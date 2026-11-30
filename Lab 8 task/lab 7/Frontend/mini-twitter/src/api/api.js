const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);

  if (!response.ok) {
    throw new Error(`Request to ${path} failed with status ${response.status}`);
  }

  return response.json();
}

export const getAllPosts = () => request("/posts");

export const getPostDetails = async (postId) => {
  const [post, comments] = await Promise.all([
    request(`/posts/${postId}`),
    request(`/posts/${postId}/comments`)
  ]);

  return { post, comments };
};

export const createNewPost = (newPostData) =>
  request("/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(newPostData)
  });

export const createNewComment = (postId, newCommentData) =>
  request(`/posts/${postId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(newCommentData)
  });
