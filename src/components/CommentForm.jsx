import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const CommentForm = ({ postId, onCommentAdded }) => {
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Configurar cámara
  useEffect(() => {
    console.log('postId recibido:', postId); // Depuración
    if (showCamera) {
      async function setupCamera() {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        } catch (error) {
          console.error('Error accediendo a la cámara:', error);
          setErrorMessage('No se pudo acceder a la cámara');
        }
      }
      setupCamera();
    }
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera]);

  // Capturar foto desde la cámara con compresión
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      const imageData = canvasRef.current.toDataURL('image/jpeg', 0.5);
      const sizeMB = (imageData.length * 3 / 4) / 1024 / 1024;
      if (sizeMB > 5) {
        setErrorMessage('La imagen es demasiado grande (máximo 5 MB)');
        return;
      }
      setImage(imageData);
      setShowCamera(false);
    }
  };

  // Manejar selección de archivo con compresión
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size / 1024 / 1024 > 5) {
        setErrorMessage('La imagen es demasiado grande (máximo 5 MB)');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          const imageData = canvas.toDataURL('image/jpeg', 0.5);
          const sizeMB = (imageData.length * 3 / 4) / 1024 / 1024;
          if (sizeMB > 5) {
            setErrorMessage('La imagen comprimida excede 5 MB');
            return;
          }
          setImage(imageData);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  // Enviar comentario
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorMessage('El comentario no puede estar vacío');
      return;
    }
    if (!postId || isNaN(postId)) {
      setErrorMessage('ID de publicación inválido');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      const response = await axios.post('http://localhost:3000/api/comments', {
        post_id: postId,
        content,
        image
      });
      setContent('');
      setImage(null);
      setShowCamera(false);
      toast.success('¡Comentario agregado con éxito!', { autoClose: 3000 });
      onCommentAdded(response.data);
    } catch (error) {
      console.error('Error añadiendo comentario:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      setErrorMessage(
        `Error al agregar comentario: ${
          error.response?.data?.error || error.message
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
      <textarea
        placeholder="Añade un comentario..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
      />
      <input type="file" accept="image/*" onChange={handleImage} />
      <button type="button" onClick={() => setShowCamera(!showCamera)}>
        {showCamera ? 'Cerrar Cámara' : 'Tomar Foto'}
      </button>
      {showCamera && (
        <div>
          <video ref={videoRef} autoPlay playsInline style={{ maxWidth: '100%' }} />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <button type="button" onClick={capturePhoto}>Capturar</button>
        </div>
      )}
      {image && <img src={image} alt="Vista previa" style={{ maxWidth: '100px', marginTop: '10px' }} />}
      <button type="submit" disabled={loading}>
        {loading ? 'Enviando...' : 'Comentar'}
      </button>
    </form>
  );
};

export default CommentForm;