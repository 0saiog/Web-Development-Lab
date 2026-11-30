import React from 'react';
import CommentList from './CommentList';

const SinglePostView = ({ post, comments }) => {
  if (!post) {
    return <p className="app__status">Loading post...</p>;
  }

  return (
    <article className="post-view">
      <h2>{post.name}</h2>
      <p>{post.content}</p>
      <hr />
      <CommentList comments={comments} />
    </article>
  );
};

export default SinglePostView;
