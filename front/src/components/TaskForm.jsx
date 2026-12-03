
import React from "react";

const TaskForm = ({
    formData,
    setFormData,
    onSubmit,
    editing,
    onCancel,
    saving = false
}) => {

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4">

            <div>
                <label className="block font-semibold mb-2">
                    Task Title
                </label>

                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter task title"
                    required
                    maxLength={120}
                    className="w-full border rounded-lg p-3"
                />
            </div>

            <div>
                <label className="block font-semibold mb-2">
                    Description
                </label>

                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter description"
                    rows="3"
                    className="w-full border rounded-lg p-3"
                />
            </div>

            <div>
                <label className="block font-semibold mb-2">
                    Status
                </label>

                <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-3"
                >
                    <option value="pending">Pending</option>
                    <option value="in progress">In Progress</option>
                    <option value="completed">Completed</option>
                </select>
            </div>

            <div>
                <label className="block font-semibold mb-2">
                    Priority
                </label>

                <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="w-full border rounded-lg p-3"
                >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
            </div>

            <div className="flex gap-3">

                <button
                    type="submit"
                    disabled={saving}
                    className="bg-blue-700 text-white px-6 py-3 rounded-lg hover:bg-blue-800"
                >
                    {saving ? "Saving..." : editing ? "Update Task" : "Create Task"}
                </button>

                {editing && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="bg-gray-500 text-white px-6 py-3 rounded-lg"
                    >
                        Cancel
                    </button>
                )}

            </div>

        </form>
    );
};

export default TaskForm;
