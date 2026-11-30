import React from 'react';

const CommentList = ({ comments }) => {
  return (
    <section className="comments" aria-label="Comments">
      <h3>Comments</h3>

      {comments && comments.length > 0 ? (
        <ul className="comments__list">
          {comments.map((comment) => (
            <li key={comment.id} className="comments__item">
              {comment.comment}
            </li>
          ))}
        </ul>
      ) : (
        <p className="comments__empty">No comments yet.</p>
      )}
    </section>
  );
};

export default CommentList;
