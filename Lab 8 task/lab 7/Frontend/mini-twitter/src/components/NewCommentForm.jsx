import React, { useState } from 'react';

const NewCommentForm = ({ onCreateComment }) => {
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!comment.trim()) {
      return;
    }

    onCreateComment({ comment: comment.trim() });
    setComment('');
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h3 className="form__title">Add a Comment</h3>

      <div className="form__field">
        <label className="form__label" htmlFor="new-comment">
          Comment
        </label>
        <textarea
          id="new-comment"
          className="form__input form__textarea"
          placeholder="Your comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />
      </div>

      <button className="btn" type="submit">
        Add Comment
      </button>
    </form>
  );
};

export default NewCommentForm;
