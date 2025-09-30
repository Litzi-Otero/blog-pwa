import React, { useState } from 'react';
import CommentForm from './CommentForm';

const PostList = ({ posts, setPosts }) => {
  const [showCommentForm, setShowCommentForm] = useState({});

  const handleCommentAdded = (postId, newComment) => {
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post
      )
    );
    // Actualizar localStorage
    const updatedPosts = posts.map(post =>
      post.id === postId
        ? { ...post, comments: [...(post.comments || []), newComment] }
        : post
    );
    localStorage.setItem('posts', JSON.stringify(updatedPosts));
    // Ocultar formulario tras añadir comentario
    setShowCommentForm(prev => ({ ...prev, [postId]: false }));
  };

  const toggleCommentForm = (postId) => {
    setShowCommentForm(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  // Mostrar mensaje si no hay publicaciones
  if (!posts || posts.length === 0) {
    return <p>No hay publicaciones disponibles.</p>;
  }

  return (
    <section className="post-list">
      {posts.map(post => (
        <div key={post.id} className="post">
          <h3>{post.title}</h3>
          <p>{post.body}</p>
          {post.image && <img src={post.image} alt="Post" />}
          <small>{new Date(post.created_at).toLocaleDateString()}</small>
          <div className="comments-section">
            <h4>Comentarios</h4>
            {post.comments && post.comments.length > 0 ? (
              post.comments.map(comment => (
                <div key={comment.id} className="comment">
                  <p>{comment.content}</p>
                  {comment.image && <img src={comment.image} alt="Comment" />}
                  <small>{new Date(comment.created_at).toLocaleDateString()}</small>
                </div>
              ))
            ) : (
              <p>Sin comentarios aún.</p>
            )}
            <button
              className="add-comment-button"
              onClick={() => toggleCommentForm(post.id)}
            >
              {showCommentForm[post.id] ? 'Cerrar Formulario' : 'Agregar Comentario'}
            </button>
            {showCommentForm[post.id] && (
              <CommentForm
                postId={post.id}
                onCommentAdded={(newComment) => handleCommentAdded(post.id, newComment)}
              />
            )}
          </div>
        </div>
      ))}
    </section>
  );
};

export default PostList;