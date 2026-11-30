import React from 'react';

const PostList = ({ posts, onSelectPost }) => {
  return (
    <section aria-labelledby="posts-title">
      <h2 id="posts-title">Posts</h2>

      {posts.length === 0 ? (
        <p className="post-list__empty">No posts yet. Create the first one above.</p>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <button
              key={post.id}
              type="button"
              className="post-card"
              onClick={() => onSelectPost(post.id)}
            >
              <span className="post-card__title">{post.name}</span>
              <span className="post-card__content">{post.content}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default PostList;
