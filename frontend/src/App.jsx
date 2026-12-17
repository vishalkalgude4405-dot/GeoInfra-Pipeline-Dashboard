
import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import "./App.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const API_URL = "http://127.0.0.1:8000";

async function fetchData(path, signal) {
  const response = await fetch(API_URL + path, { signal });

  if (!response.ok) {
    throw new Error("Unable to fetch dashboard data.");
  }

  return response.json();
}

function SummaryCard({ title, value }) {
  return (
    <div className="summary-card">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  );
}

function ProgressBar({ value }) {
  return (
    <div className="progress-container">
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${Math.min(100, Number(value))}%`
          }}
        />
      </div>
      <span>{Number(value).toFixed(1)}%</span>
    </div>
  );
}

function App() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [summary, setSummary] = useState(null);
  const [projectData, setProjectData] = useState([]);
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load dashboard data whenever the selected project changes
  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        const filter = selectedProject
          ? `?project_id=${encodeURIComponent(selectedProject)}`
          : "";

        const signal = controller.signal;

        const [projectList, summaryData, reportData, pipelineData] =
          await Promise.all([
            fetchData("/api/projects", signal),
            fetchData("/api/dashboard/summary" + filter, signal),
            fetchData("/api/dashboard/projects" + filter, signal),
            selectedProject
              ? fetchData(
                  `/api/projects/${encodeURIComponent(selectedProject)}/pipelines`,
                  signal
                )
              : Promise.resolve([])
          ]);

        setProjects(projectList);
        setSummary(summaryData);
        setProjectData(reportData);
        setPipelines(pipelineData);
        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Could not load data. Please check the backend server.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => controller.abort();
  }, [selectedProject]);

  function selectProject(projectId) {
    if (projectId !== selectedProject) {
      setLoading(true);
      setSelectedProject(projectId);
    }
  }

  // Prepare data for the progress chart
  const chartData = {
    labels: projectData.map((project) => project.project_id),
    datasets: [
      {
        label: "Planned Length (m)",
        data: projectData.map(
          (project) => Number(project.planned_length_m)
        ),
        backgroundColor: "#94a3b8",
        borderRadius: 5
      },
      {
        label: "Laid Length (m)",
        data: projectData.map(
          (project) => Number(project.laid_length_m)
        ),
        backgroundColor: "#087f8c",
        borderRadius: 5
      }
    ]
  };

  const chartOptions = {
    animation: false,
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Length (metres)"
        }
      }
    }
  };

  function formatLength(value) {
    return Number(value).toLocaleString("en-IN") + " m";
  }

  return (
    <div className="dashboard">
      <header className="header">
        <div>
          <h1>GeoInfra Systems</h1>
          <p>Project-Wise Pipeline Progress Dashboard</p>
        </div>
        <span className="header-label">
          Water Supply Projects
        </span>
      </header>

      <main className="main-content">
        <div className="toolbar">
          <div>
            <h2>Project Overview</h2>
            <p>Monitor pipeline laying and project progress.</p>
          </div>

          <div className="filter">
            <label htmlFor="project">Select Project</label>
            <select
              id="project"
              value={selectedProject}
              onChange={(e) => selectProject(e.target.value)}
            >
              <option value="">All Projects</option>

              {projects.map((project) => (
                <option
                  key={project.project_id}
                  value={project.project_id}
                >
                  {project.project_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && <p className="notice">Loading dashboard...</p>}

        {!loading && error && (
          <p className="error">{error}</p>
        )}

        {!loading && !error && summary && (
          <>
            <div className="summary-grid">
              <SummaryCard
                title="Total Projects"
                value={summary.total_projects}
              />
              <SummaryCard
                title="Total Pipelines"
                value={summary.total_pipelines}
              />
              <SummaryCard
                title="Planned Length"
                value={formatLength(summary.planned_length_m)}
              />
              <SummaryCard
                title="Laid Length"
                value={formatLength(summary.laid_length_m)}
              />
              <SummaryCard
                title="Remaining Length"
                value={formatLength(summary.remaining_length_m)}
              />
              <SummaryCard
                title="Overall Progress"
                value={Number(summary.overall_progress).toFixed(1) + "%"}
              />
              <SummaryCard
                title="Complete Pipelines"
                value={summary.complete_pipelines}
              />
              <SummaryCard
                title="Pending Pipelines"
                value={summary.pending_pipelines}
              />
            </div>

            <section className="panel">
              <h2>Planned vs Laid Length</h2>
              <div className="chart">
                <Bar data={chartData} options={chartOptions} />
              </div>
            </section>

            <section className="panel">
              <h2>Project-Wise Progress</h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Project ID</th>
                      <th>Project Name</th>
                      <th>Pipelines</th>
                      <th>Planned</th>
                      <th>Laid</th>
                      <th>Remaining</th>
                      <th>Progress</th>
                      <th>Complete</th>
                      <th>Pending</th>
                    </tr>
                  </thead>

                  <tbody>
                    {projectData.map((project) => (
                      <tr key={project.project_id}>
                        <td>{project.project_id}</td>
                        <td>
                          <button
                            className="project-link"
                            onClick={() =>
                              selectProject(project.project_id)
                            }
                          >
                            {project.project_name}
                          </button>
                        </td>
                        <td>{project.total_pipelines}</td>
                        <td>{formatLength(project.planned_length_m)}</td>
                        <td>{formatLength(project.laid_length_m)}</td>
                        <td>{formatLength(project.remaining_length_m)}</td>
                        <td>
                          <ProgressBar value={project.progress_percent} />
                        </td>
                        <td>{project.complete_pipelines}</td>
                        <td>{project.pending_pipelines}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel">
              <h2>Pipeline-Wise Details</h2>

              {!selectedProject ? (
                <p className="notice">
                  Select a project to view individual pipeline details.
                </p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Pipeline ID</th>
                        <th>Pipeline Name</th>
                        <th>Planned</th>
                        <th>Laid</th>
                        <th>Remaining</th>
                        <th>Progress</th>
                        <th>Status</th>
                        <th>Last Laying Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pipelines.map((pipeline) => (
                        <tr key={pipeline.pipeline_id}>
                          <td>{pipeline.pipeline_id}</td>
                          <td>{pipeline.pipeline_name}</td>
                          <td>{formatLength(pipeline.planned_length_m)}</td>
                          <td>{formatLength(pipeline.laid_length_m)}</td>
                          <td>{formatLength(pipeline.remaining_length_m)}</td>
                          <td>
                            <ProgressBar value={pipeline.progress_percent} />
                          </td>
                          <td>
                            <span className={
                              pipeline.status === "Complete"
                                ? "status complete"
                                : "status pending"
                            }>
                              {pipeline.status}
                            </span>
                          </td>
                          <td>
                            {pipeline.last_laying_date || "No records"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        <footer>
          Pipeline Progress Monitoring | GeoInfra Internship Task
        </footer>
      </main>
    </div>
  );
}

export default App;
