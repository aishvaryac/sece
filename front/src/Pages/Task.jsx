import { useCallback, useEffect, useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import API from "../services/api";
import socket from "../services/socket";

const emptyForm = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
};

export default function Task() {
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [socketId, setSocketId] = useState(socket.id || "");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await API.get("/tasks/getTask");
      const result = response.data?.data ?? response.data;
      setTasks(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks. Check that the backend and MongoDB are running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const loadTasks = async () => {
      try {
        const response = await API.get("/tasks/getTask");
        const result = response.data?.data ?? response.data;
        if (!ignore) setTasks(Array.isArray(result) ? result : []);
      } catch (err) {
        if (!ignore) {
          setError(err.response?.data?.message || "Could not load tasks. Check that the backend and MongoDB are running.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadTasks();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const onConnect = () => setSocketId(socket.id || "");
    const onDisconnect = () => setSocketId("");

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    if (!socket.connected) {
      socket.connect();
    } else {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.disconnect();
    };
  }, []);

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      socketId: socket.id || socketId || "",
    };
    if (!payload.title) {
      setError("Please enter a task title.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await API.put(`/tasks/update/${editingId}`, payload);
        setMessage("Task updated successfully.");
      } else {
        await API.post("/tasks/create", payload);
        setMessage("Task created successfully.");
      }
      resetForm();
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Task could not be saved. Check the backend connection.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setFormData({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "pending",
      priority: task.priority || "medium",
    });
    setEditingId(task._id);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    setError("");
    setMessage("");
    try {
      await API.delete(`/tasks/delete/${id}`);
      if (editingId === id) resetForm();
      setMessage("Task deleted successfully.");
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Task could not be deleted.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-700">PulseWorks AI</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Task Management</h1>
          <p className="mt-2 text-slate-600">Create, update, view and delete your tasks.</p>
          <p className="mt-2 text-xs text-slate-500">
            Active Socket ID:{" "}
            <code className="rounded bg-white px-2 py-0.5 font-mono text-slate-800">
              {socketId || "Connecting..."}
            </code>
          </p>
        </header>

        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-900">{editingId ? "Update Task" : "Add New Task"}</h2>
          <TaskForm
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            editing={Boolean(editingId)}
            onCancel={resetForm}
            saving={saving}
          />
        </section>

        {message && <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-green-800">{message}</p>}
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">All Tasks ({tasks.length})</h2>
            <button type="button" onClick={fetchTasks} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Refresh</button>
          </div>
          {loading ? <p className="py-8 text-center text-slate-500">Loading tasks...</p> : (
            <TaskList tasks={tasks} onEdit={handleEdit} onDelete={handleDelete} />
          )}
        </section>
        <footer className="py-8 text-center text-sm text-slate-500">PulseWorks AI · Task Management System</footer>
      </div>
    </main>
  );
}
