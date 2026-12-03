
import React, { useEffect, useState } from 'react';
import './App.css';

const API = 'https://jsonplaceholder.typicode.com/posts';

const STORAGE_KEY = 'post_dashboard_data';
const HISTORY_KEY = 'post_dashboard_history';

function App() {

  // Load saved posts
  const [posts, setPosts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved !== null ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Load activity history
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(HISTORY_KEY) || '[]'
      );
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(
    () => localStorage.getItem(STORAGE_KEY) === null
  );

  const [error, setError] = useState('');

  const [apiStatus, setApiStatus] = useState(
    () => localStorage.getItem(STORAGE_KEY) !== null
      ? 'Local Data'
      : 'Connecting...'
  );

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState('');

  const [showHistory, setShowHistory] = useState(true);

  const [form, setForm] = useState({
    title: '',
    body: ''
  });

  // Save posts to localStorage
  const savePosts = (updatedPosts) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedPosts)
      );

      setPosts(updatedPosts);
      return true;

    } catch {
      setMessage('Failed to save posts in browser storage.');
      return false;
    }
  };

  // Record activity history
  const addHistory = (action, post, oldPost = null) => {

    const activity = {
      id: Date.now() + Math.random(),
      action: action,
      postId: post.id,
      title: post.title,
      body: post.body,

      oldTitle: oldPost?.title || '',
      oldBody: oldPost?.body || '',

      date: new Date().toLocaleString()
    };

    setHistory(prev => {

      const updatedHistory = [
        activity,
        ...prev
      ];

      try {
        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify(updatedHistory)
        );
      } catch {
        setMessage('Could not save activity history.');
      }

      return updatedHistory;
    });
  };

  // GET: Fetch posts from API
  const fetchPosts = async () => {

    try {

      setLoading(true);

      const response = await fetch(API);

      if (!response.ok) {
        throw new Error('Failed to fetch posts');
      }

      const data = await response.json();

      if (savePosts(data)) {
        setApiStatus('Connected');
        setError('');
      }

    } catch (err) {

      setError(err.message);
      setApiStatus('Offline');

    } finally {

      setLoading(false);

    }
  };

  // Fetch API data only on first visit
  useEffect(() => {

    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      fetchPosts();
    }

  }, []);

  // Handle form input
  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value
    }));

  };

  // POST: Add new post
  const addPost = (e) => {

    e.preventDefault();

    const newId = posts.length > 0
      ? Math.max(...posts.map(post => post.id)) + 1
      : 1;

    const newPost = {
      id: newId,
      userId: 1,
      title: form.title.trim(),
      body: form.body.trim()
    };

    const updatedPosts = [
      newPost,
      ...posts
    ];

    if (savePosts(updatedPosts)) {

      addHistory('CREATE', newPost);

      setMessage('Post added successfully!');

      closeForm();

    }

  };

  // Open edit form
  const handleEdit = (post) => {

    setEditId(post.id);

    setForm({
      title: post.title,
      body: post.body
    });

    setShowForm(true);
    setMessage('');

  };

  // PUT: Update post
  const updatePost = (e) => {

    e.preventDefault();

    const oldPost = posts.find(
      post => post.id === editId
    );

    if (!oldPost) return;

    const updatedPost = {
      ...oldPost,
      title: form.title.trim(),
      body: form.body.trim()
    };

    const updatedPosts = posts.map(post =>
      post.id === editId
        ? updatedPost
        : post
    );

    if (savePosts(updatedPosts)) {

      addHistory(
        'UPDATE',
        updatedPost,
        oldPost
      );

      setMessage('Post updated successfully!');

      closeForm();

    }

  };

  // DELETE: Delete post
  const deletePost = (id) => {

    const confirmDelete = window.confirm(
      'Are you sure you want to delete this post?'
    );

    if (!confirmDelete) return;

    const deletedPost = posts.find(
      post => post.id === id
    );

    if (!deletedPost) return;

    const updatedPosts = posts.filter(
      post => post.id !== id
    );

    if (savePosts(updatedPosts)) {

      addHistory('DELETE', deletedPost);

      setMessage('Post deleted successfully!');

    }

  };

  // Clear activity history
  const clearHistory = () => {

    const confirmClear = window.confirm(
      'Are you sure you want to clear all activity history?'
    );

    if (!confirmClear) return;

    try {

      localStorage.setItem(HISTORY_KEY, '[]');

      setHistory([]);

      setMessage('Activity history cleared!');

    } catch {
      setMessage('Unable to clear history.');
    }

  };

  // Close form
  const closeForm = () => {

    setShowForm(false);

    setEditId(null);

    setForm({
      title: '',
      body: ''
    });

  };

  // Search posts
  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(
      search.toLowerCase()
    ) ||
    post.body.toLowerCase().includes(
      search.toLowerCase()
    )
  );

  // Statistics
  const totalPosts = posts.length;
  const totalActivities = history.length;

  const createdCount = history.filter(
    item => item.action === 'CREATE'
  ).length;

  const updatedCount = history.filter(
    item => item.action === 'UPDATE'
  ).length;

  const deletedCount = history.filter(
    item => item.action === 'DELETE'
  ).length;

  return (

    <div className="dashboard">

      {/* Header */}
      <header className="header">

        <div>
          <h1>Post Dashboard</h1>
          <p>Manage all your posts in one place</p>
        </div>

        <button
          className="add-btn"
          onClick={() => {
            closeForm();
            setShowForm(true);
            setMessage('');
          }}
        >
          + Add New Post
        </button>

      </header>

      {/* Notification */}
      {message && (
        <div className="message">
          {message}
        </div>
      )}

      {/* Statistics */}
      <div className="stats">

        <div className="stat-card">
          <h3>Total Posts</h3>
          <h2>{totalPosts}</h2>
        </div>

        <div className="stat-card">
          <h3>API / Storage Status</h3>
          <h2 className="connected">{apiStatus}</h2>
        </div>

        <div className="stat-card">
          <h3>Total Activities</h3>
          <h2>{totalActivities}</h2>
        </div>

        <div className="stat-card">
          <h3>Deleted Posts</h3>
          <h2>{deletedCount}</h2>
        </div>

      </div>

      {/* Search */}
      <div className="toolbar">

        <input
          type="text"
          placeholder="Search posts by title or content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {/* Add / Edit Form */}
      {showForm && (

        <div className="form-container">

          <h2>
            {editId !== null
              ? 'Edit Post'
              : 'Create New Post'}
          </h2>

          <form
            onSubmit={
              editId !== null
                ? updatePost
                : addPost
            }
          >

            <label>Post Title</label>

            <input
              type="text"
              name="title"
              placeholder="Enter post title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <label>Post Content</label>

            <textarea
              name="body"
              placeholder="Enter post content"
              value={form.body}
              onChange={handleChange}
              required
              rows="5"
            />

            <div className="form-actions">

              <button
                type="submit"
                className="save-btn"
              >
                {editId !== null
                  ? 'Update Post'
                  : 'Create Post'}
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={closeForm}
              >
                Cancel
              </button>

            </div>

          </form>

        </div>

      )}

      {/* Posts Section */}
      <section className="posts-section">

        <div className="section-heading">

          <h2>All Posts</h2>

          <span>
            {filteredPosts.length} posts found
          </span>

        </div>

        {loading ? (

          <p className="loading">
            Loading posts...
          </p>

        ) : error && posts.length === 0 ? (

          <p className="error">
            {error}
          </p>

        ) : filteredPosts.length === 0 ? (

          <p className="empty">
            No posts found.
          </p>

        ) : (

          <div className="posts-grid">

            {filteredPosts.map(post => (

              <div
                className="post-card"
                key={post.id}
              >

                <div className="post-top">

                  <span className="post-id">
                    POST #{post.id}
                  </span>

                </div>

                <h3>{post.title}</h3>

                <p className="post-body">
                  {post.body}
                </p>

                <div className="card-actions">

                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(post)}
                  >
                    ✎ Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deletePost(post.id)}
                  >
                    ✕ Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

      {/* Activity History */}
      <section className="history-section">

        <div className="section-heading">

          <div>
            <h2>Activity History</h2>
            <span>
              Track all created, updated and deleted posts
            </span>
          </div>

          <button
            className="cancel-btn"
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? 'Hide History' : 'Show History'}
          </button>

        </div>

        {/* History Statistics */}
        <div className="stats history-stats">

          <div className="stat-card">
            <h3>Created</h3>
            <h2>{createdCount}</h2>
          </div>

          <div className="stat-card">
            <h3>Updated</h3>
            <h2>{updatedCount}</h2>
          </div>

          <div className="stat-card">
            <h3>Deleted</h3>
            <h2>{deletedCount}</h2>
          </div>

        </div>

        {showHistory && (

          <>

            <div className="history-toolbar">

              <h3>Recent Activities ({history.length})</h3>

              {history.length > 0 && (

                <button
                  className="delete-btn"
                  onClick={clearHistory}
                >
                  Clear History
                </button>

              )}

            </div>

            {history.length === 0 ? (

              <p className="empty">
                No activity recorded yet.
              </p>

            ) : (

              <div className="history-list">

                {history.map(item => (

                  <div
                    className="history-card"
                    key={item.id}
                  >

                    <div className="history-info">

                      <span
                        className={`history-badge ${item.action.toLowerCase()}`}
                      >
                        {item.action}
                      </span>

                      <h3>{item.title}</h3>

                      <p>
                        Post ID: #{item.postId}
                      </p>

                      <small>
                        {item.date}
                      </small>

                      {item.action === 'UPDATE' && (

                        <div className="history-changes">

                          <h4>Changes Made</h4>

                          <p>
                            <strong>Previous title:</strong>
                            {' '}{item.oldTitle}
                          </p>

                          <p>
                            <strong>New title:</strong>
                            {' '}{item.title}
                          </p>

                          <p>
                            <strong>Previous content:</strong>
                            {' '}{item.oldBody}
                          </p>

                          <p>
                            <strong>New content:</strong>
                            {' '}{item.body}
                          </p>

                        </div>

                      )}

                      {item.action === 'DELETE' && (

                        <div className="history-changes">

                          <h4>Deleted Post Details</h4>

                          <p>
                            <strong>Title:</strong>
                            {' '}{item.title}
                          </p>

                          <p>
                            <strong>Content:</strong>
                            {' '}{item.body}
                          </p>

                        </div>

                      )}

                      {item.action === 'CREATE' && (

                        <div className="history-changes">

                          <p>
                            <strong>Created title:</strong>
                            {' '}{item.title}
                          </p>

                          <p>
                            <strong>Content:</strong>
                            {' '}{item.body}
                          </p>

                        </div>

                      )}

                    </div>

                  </div>

                ))}

              </div>

            )}

          </>

        )}

      </section>

    </div>

  );

}

export default App;
