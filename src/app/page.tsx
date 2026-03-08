'use client';

import { useState, useEffect } from 'react';

interface Email {
  id: string;
  from: string;
  subject: string;
  preview: string;
  timestamp: string;
}

interface Todo {
  id: string;
  text: string;
  source: string;
  completed: boolean;
  createdAt: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  updatedAt: string;
}

export default function Dashboard() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [emailsRes, todosRes, projectsRes] = await Promise.all([
        fetch('/api/emails'),
        fetch('/api/todos'),
        fetch('/api/projects'),
      ]);
      
      const emailsData = await emailsRes.json();
      const todosData = await todosRes.json();
      const projectsData = await projectsRes.json();
      
      setEmails(emailsData.emails || []);
      setTodos(todosData.todos || []);
      setProjects(projectsData.projects || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function completeTodo(id: string) {
    try {
      await fetch('/api/todos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, completed: true }),
      });
      setTodos(todos.filter(t => t.id !== id));
    } catch (error) {
      console.error('Failed to complete todo:', error);
    }
  }

  function formatTime(timestamp: string) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-8">Kevin&apos;s Dashboard</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Emails Panel */}
        <div className="bg-gray-900 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span>📧</span> Emails to Respond
            <span className="text-sm text-gray-500">({emails.length})</span>
          </h2>
          <div className="space-y-3">
            {emails.length === 0 ? (
              <p className="text-gray-500 text-sm">No emails need response</p>
            ) : (
              emails.map(email => (
                <div key={email.id} className="bg-gray-800 rounded p-3 hover:bg-gray-750 cursor-pointer">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-sm truncate flex-1">{email.from}</span>
                    <span className="text-xs text-gray-500 ml-2">{formatTime(email.timestamp)}</span>
                  </div>
                  <div className="text-sm text-gray-300 truncate">{email.subject}</div>
                  <div className="text-xs text-gray-500 truncate mt-1">{email.preview}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Todos Panel */}
        <div className="bg-gray-900 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span>✅</span> Todos
            <span className="text-sm text-gray-500">({todos.length})</span>
          </h2>
          <div className="space-y-2">
            {todos.length === 0 ? (
              <p className="text-gray-500 text-sm">All caught up!</p>
            ) : (
              todos.map(todo => (
                <div key={todo.id} className="flex items-center gap-3 bg-gray-800 rounded p-3">
                  <input
                    type="checkbox"
                    className="w-5 h-5 rounded cursor-pointer"
                    onChange={() => completeTodo(todo.id)}
                  />
                  <div className="flex-1">
                    <div className="text-sm">{todo.text}</div>
                    <div className="text-xs text-gray-500">from: {todo.source}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Projects Panel */}
        <div className="bg-gray-900 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <span>📁</span> Projects
            <span className="text-sm text-gray-500">({projects.length})</span>
          </h2>
          <div className="space-y-3">
            {projects.length === 0 ? (
              <p className="text-gray-500 text-sm">No active projects</p>
            ) : (
              projects.map(project => (
                <div key={project.id} className="bg-gray-800 rounded p-3">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium">{project.name}</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      project.status === 'active' ? 'bg-green-900 text-green-300' :
                      project.status === 'pending' ? 'bg-yellow-900 text-yellow-300' :
                      'bg-gray-700 text-gray-300'
                    }`}>{project.status}</span>
                  </div>
                  <div className="text-sm text-gray-400">{project.description}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
