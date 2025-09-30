import React, { useState, useEffect } from 'react';
import PostList from './PostList';
import PostForm from './PostForm';
import axios from 'axios';

const Home = () => {
  const [showForm, setShowForm] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Función para cargar posts
  const fetchPosts = async () => {
    setLoading(true);
    try {
      console.log('Cargando posts desde API...');
      const response = await axios.get('http://localhost:3000/api/posts');
      console.log('Posts obtenidos de API:', response.data);
      setPosts(response.data);
      localStorage.setItem('posts', JSON.stringify(response.data));
    } catch (error) {
      console.error('Error en fetchPosts:', error.message, error.response?.data);
      const savedPosts = localStorage.getItem('posts');
      if (savedPosts) {
        console.log('Cargando posts desde localStorage:', JSON.parse(savedPosts));
        setPosts(JSON.parse(savedPosts));
      } else {
        console.log('No hay posts en localStorage, usando fallback');
        setPosts([{ title: 'Offline', body: 'No hay conexión', comments: [] }]);
      }
    } finally {
      setLoading(false);
    }
  };

  // Cargar posts al montar el componente
  useEffect(() => {
    console.log('Componente Home montado, cargando posts iniciales...');
    fetchPosts();
  }, []);

  // Manejar nuevo post
  const handlePostAdded = (newPost) => {
    console.log('handlePostAdded llamado con nuevo post:', newPost);
    if (!newPost || !newPost.id || !newPost.title || !newPost.body) {
      console.error('Post inválido recibido en handlePostAdded:', newPost);
      return;
    }
    setPosts(prevPosts => {
      const updatedPosts = [newPost, ...prevPosts];
      console.log('Actualizando estado posts:', updatedPosts);
      localStorage.setItem('posts', JSON.stringify(updatedPosts));
      return updatedPosts;
    });
  };

  // Manejar notificaciones push
  const handleNotifications = async () => {
    console.log('Botón Activar Notificaciones clicado');
    if (!('Notification' in window)) {
      console.error('Este navegador no soporta notificaciones');
      alert('Este navegador no soporta notificaciones. Usa un navegador compatible como Chrome o Firefox.');
      return;
    }
    if (!('serviceWorker' in navigator)) {
      console.error('Este navegador no soporta Service Workers');
      alert('Este navegador no soporta Service Workers. Usa un navegador compatible como Chrome o Firefox.');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        console.error('No hay Service Worker registrado');
        alert('Error: No se encontró un Service Worker registrado. Recarga la página e intenta de nuevo.');
        return;
      }
      console.log('Service Worker encontrado:', registration);

      const currentPermission = Notification.permission;
      console.log('Permiso actual de notificaciones:', currentPermission);
      if (currentPermission === 'denied') {
        alert('El permiso de notificaciones está denegado. Restablece los permisos en Chrome: 1) Haz clic en el candado junto a la URL > Configuración del sitio > Notificaciones > Selecciona "Permitir" o "Preguntar". Alternativamente, prueba en modo incógnito o en otro navegador.');
        return;
      }
      if (currentPermission === 'granted') {
        console.log('Permiso ya otorgado, procediendo con suscripción...');
      } else {
        const permission = await Notification.requestPermission();
        console.log('Permiso solicitado, resultado:', permission);
        if (permission !== 'granted') {
          console.log('Permiso de notificaciones denegado');
          alert('Permiso de notificaciones denegado. Puedes cambiarlo en la configuración del navegador o probar en modo incógnito.');
          return;
        }
      }

      const swRegistration = await navigator.serviceWorker.ready;
      console.log('Service Worker listo:', swRegistration);
      const subscription = await swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: 'BI7jVBSxAoHL6FG_3_wPD_hiVEarq3f29D9IkeJ4wm3grt31926a_BtE5hfbE0grYDgCkaFrjgo79ZJfHicVyH4'
      });
      console.log('Suscripción creada:', JSON.stringify(subscription));
      await axios.post('http://localhost:3000/subscribe', subscription);
      console.log('Suscripción enviada al backend');
      alert('¡Notificaciones activadas con éxito! Recibirás notificaciones de nuevos posts y comentarios.');
    } catch (error) {
      console.error('Error al activar notificaciones:', error.message, error);
      alert(`Error al activar notificaciones: ${error.message}. Verifica que el backend esté corriendo y que el Service Worker esté registrado.`);
    }
  };

  if (loading) return <p>Cargando...</p>;

  return (
    <div>
      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cerrar Formulario' : 'Agregar Publicación'}
      </button>
      <button onClick={handleNotifications}>Activar Notificaciones</button>
      {showForm && <PostForm onPostAdded={handlePostAdded} />}
      <PostList posts={posts} setPosts={setPosts} />
    </div>
  );
};

export default Home;