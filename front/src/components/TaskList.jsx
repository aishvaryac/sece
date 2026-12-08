import React from "react";

const TaskList = ({ tasks, onEdit, onDelete }) => {

    if (tasks.length === 0) {
        return (
            <p className="text-center text-gray-500 py-8">
                No tasks available. Create your first task!
            </p>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {tasks.map((task) => (

                <div
                    key={task._id}
                    className="border rounded-xl p-5 shadow-md bg-white"
                >

                    <h3 className="text-xl font-bold text-blue-900">
                        {task.title}
                    </h3>

                    <p className="text-gray-600 my-3">
                        {task.description}
                    </p>

                    <p className="mb-2">
                        <strong>Status:</strong> {task.status}
                    </p>

                    <p className="mb-2">
                        <strong>Priority:</strong> {task.priority}
                    </p>

                    <div className="mb-4 flex flex-wrap gap-2 text-xs text-slate-500 font-mono">
                        {task._id && (
                            <span className="rounded bg-slate-100 px-2 py-0.5">
                                _id: {task._id}
                            </span>
                        )}
                        {task.socketId && (
                            <span className="rounded bg-blue-50 px-2 py-0.5 text-blue-800">
                                socketId: {task.socketId}
                            </span>
                        )}
                    </div>

                    <div className="flex gap-3">

                        <button
                            type="button"
                            onClick={() => onEdit(task)}
                            className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                        >
                            Edit
                        </button>

                        <button
                            type="button"
                            onClick={() => onDelete(task._id)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                        >
                            Delete
                        </button>

                    </div>

                </div>

            ))}

        </div>
    );
};

export default TaskList;
