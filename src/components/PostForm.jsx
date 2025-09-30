import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const PostForm = ({ onPostAdded }) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Configurar cámara
  useEffect(() => {
    if (showCamera) {
      async function setupCamera() {
        try {
          console.log('Configurando cámara...');
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
            console.log('Cámara iniciada');
          }
        } catch (error) {
          console.error('Error accediendo a la cámara:', error.message);
          setErrorMessage('No se pudo acceder a la cámara');
        }
      }
      setupCamera();
    }
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
        console.log('Cámara detenida');
      }
    };
  }, [showCamera]);

  // Capturar foto desde la cámara con compresión
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      console.log('Capturando foto...');
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);
      const imageData = canvasRef.current.toDataURL('image/jpeg', 0.5);
      const sizeMB = (imageData.length * 3 / 4) / 1024 / 1024;
      console.log('Tamaño de la imagen capturada:', sizeMB.toFixed(2), 'MB');
      if (sizeMB > 5) {
        setErrorMessage('La imagen es demasiado grande (máximo 5 MB). Usa una imagen más pequeña.');
        return;
      }
      setImage(imageData);
      setShowCamera(false);
      console.log('Foto capturada y guardada');
    }
  };

  // Manejar selección de archivo
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log('Archivo seleccionado:', file.name, 'Tamaño:', (file.size / 1024 / 1024).toFixed(2), 'MB');
      if (file.size / 1024 / 1024 > 5) {
        setErrorMessage('La imagen es demasiado grande (máximo 5 MB). Usa una imagen más pequeña.');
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
          console.log('Tamaño de la imagen comprimida:', sizeMB.toFixed(2), 'MB');
          if (sizeMB > 5) {
            setErrorMessage('La imagen comprimida excede 5 MB. Usa una imagen más pequeña.');
            return;
          }
          setImage(imageData);
          console.log('Imagen comprimida y guardada');
        };
      };
      reader.readAsDataURL(file);
    }
  };

  // Enviar post
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Formulario enviado en PostForm');
    setLoading(true);
    setErrorMessage('');
    const newPost = { title, body, image };
    console.log('Enviando post al servidor:', newPost);
    try {
      const response = await axios.post('http://localhost:3000/api/posts', newPost);
      console.log('Respuesta del servidor:', response.data);
      if (!response.data || !response.data.id || !response.data.title || !response.data.body) {
        throw new Error('Respuesta del servidor inválida: falta id, title o body');
      }
      console.log('Post creado en servidor:', response.data);
      setTitle('');
      setBody('');
      setImage(null);
      setShowCamera(false);
      toast.success('¡Post agregado con éxito!', { autoClose: 3000 });
      console.log('Llamando a onPostAdded con:', response.data);
      onPostAdded(response.data); // Pasar el post del servidor
    } catch (error) {
      console.error('Error al guardar post:', error.message, error.response?.status, error.response?.data);
      setErrorMessage(`Error al guardar el post: ${error.message}${error.response?.data?.error ? ` - ${error.response.data.error}` : ''}`);
      const offlinePost = {
        ...newPost,
        id: Date.now(),
        created_at: new Date().toISOString(),
        comments: []
      };
      console.log('Guardando post offline:', offlinePost);
      console.log('Llamando a onPostAdded con post offline:', offlinePost);
      onPostAdded(offlinePost); // Pasar el post offline
      toast.success('¡Post guardado localmente!', { autoClose: 3000 });
    } finally {
      setLoading(false);
      console.log('handleSubmit finalizado');
    }
  };

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
      <input
        type="text"
        placeholder="Título"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        placeholder="Escribe tu publicación..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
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
        {loading ? 'Publicando...' : 'Publicar'}
      </button>
    </form>
  );
};

export default PostForm;