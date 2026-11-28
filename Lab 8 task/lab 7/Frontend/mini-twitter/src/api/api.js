const MOCK_SERVER_URL = "http://localhost:3000";

export const getAllPosts = async () => {
  try {
    const response = await fetch(`${MOCK_SERVER_URL}/posts`);
    if (!response.ok) {
      throw new Error(`Failed to fetch posts: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error in getAllPosts:", error);
    return [];
  }
};

export const getPostDetails = async (postId) => {
  try {
    const [postResponse, commentsResponse] = await Promise.all([
      fetch(`${MOCK_SERVER_URL}/posts/${postId}`),
      fetch(`${MOCK_SERVER_URL}/posts/${postId}/comments`)
    ]);

    if (!postResponse.ok) {
      throw new Error(`Failed to fetch post ${postId}: ${postResponse.status}`);
    }
    if (!commentsResponse.ok) {
      throw new Error(`Failed to fetch comments for post ${postId}: ${commentsResponse.status}`);
    }

    const postData = await postResponse.json();
    const commentsData = await commentsResponse.json();

    return { post: postData, comments: commentsData };
  } catch (error) {
    console.error(`Error in getPostDetails for post ${postId}:`, error);
    return { post: null, comments: [] };
  }
};

export const createNewPost = async (newPostData) => {
  try {
    const response = await fetch(`${MOCK_SERVER_URL}/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newPostData)
    });

    if (!response.ok) {
      throw new Error(`Failed to create post: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error in createNewPost:", error);
    throw error;
  }
};

export const createNewComment = async (postId, newCommentData) => {
  try {
    const response = await fetch(`${MOCK_SERVER_URL}/posts/${postId}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newCommentData)
    });

    if (!response.ok) {
      throw new Error(`Failed to create comment: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Error in createNewComment for post ${postId}:`, error);
    throw error;
  }
};