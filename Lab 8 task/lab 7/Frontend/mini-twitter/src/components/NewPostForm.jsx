import React, { useState } from 'react';

const NewPostForm = ({ onCreatePost }) => {
  const [name, setName] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim() || !content.trim()) {
      return;
    }

    onCreatePost({ name: name.trim(), content: content.trim() });
    setName('');
    setContent('');
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2 className="form__title">Create a New Post</h2>

      <div className="form__field">
        <label className="form__label" htmlFor="post-name">
          Title
        </label>
        <input
          id="post-name"
          className="form__input"
          type="text"
          placeholder="Title"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="form__field">
        <label className="form__label" htmlFor="post-content">
          Content
        </label>
        <textarea
          id="post-content"
          className="form__input form__textarea"
          placeholder="What's on your mind?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />
      </div>

      <button className="btn" type="submit">
        Post
      </button>
    </form>
  );
};

export default NewPostForm;
