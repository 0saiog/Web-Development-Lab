import React, { useState, useEffect } from 'react';
import PostList from './components/PostList';
import NewPostForm from './components/NewPostForm';
import SinglePostView from './components/SinglePostView';
import NewCommentForm from './components/NewCommentForm';
import { getAllPosts, getPostDetails, createNewPost, createNewComment } from './api/api';

const API_ERROR =
  'Could not reach the API. Make sure the Lab 8 server is running on http://localhost:3000.';

const App = () => {
  const [view, setView] = useState('LIST_VIEW'); // 'LIST_VIEW' or 'DETAIL_VIEW'
  const [posts, setPosts] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load initial posts
  useEffect(() => {
    let active = true;

    const loadPosts = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await getAllPosts();
        if (active) {
          setPosts(data);
        }
      } catch {
        if (active) {
          setError(API_ERROR);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPosts();

    return () => {
      active = false;
    };
  }, []);

  // Handler to select a post and switch to detail view
  const handleSelectPost = async (postId) => {
    setError('');

    try {
      const { post, comments } = await getPostDetails(postId);
      setSelectedPostId(postId);
      setSelectedPost(post);
      setComments(comments);
      setView('DETAIL_VIEW');
    } catch (err) {
      setSelectedPostId(null);
      setError(API_ERROR);
    }
  };

  // Handler to go back to the list view
  const handleBackToList = () => {
    setView('LIST_VIEW');
    setSelectedPostId(null);
    setSelectedPost(null);
    setComments([]);
    setError('');
  };

  // Handler to create a new post
  const handleCreatePost = async (newPostData) => {
    setError('');

    try {
      await createNewPost(newPostData);
      // After creating, re-fetch all posts to update the list
      const data = await getAllPosts();
      setPosts(data);
    } catch (err) {
      setError(API_ERROR);
    }
  };

  // Handler to create a new comment
  const handleCreateComment = async (newCommentData) => {
    if (!selectedPostId) {
      return;
    }

    setError('');

    try {
      await createNewComment(selectedPostId, newCommentData);
      // After creating, re-fetch post details to update comments
      const { comments } = await getPostDetails(selectedPostId);
      setComments(comments);
    } catch (err) {
      setError(API_ERROR);
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Mini-Twitter</h1>
        {view === 'DETAIL_VIEW' && (
          <button type="button" className="app__back" onClick={handleBackToList}>
            &larr; Back to Posts
          </button>
        )}
      </header>

      {error && (
        <p className="app__error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="app__status" role="status">
          Loading posts...
        </p>
      ) : view === 'LIST_VIEW' ? (
        <>
          <NewPostForm onCreatePost={handleCreatePost} />
          <PostList posts={posts} onSelectPost={handleSelectPost} />
        </>
      ) : (
        <>
          <SinglePostView post={selectedPost} comments={comments} />
          <NewCommentForm onCreateComment={handleCreateComment} />
        </>
      )}
    </div>
  );
};

export default App;
