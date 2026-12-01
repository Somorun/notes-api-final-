
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Plus, LayoutDashboard, StickyNote, Folder,
  Settings, Bell, LogOut, Clock, Trash2, X, Pencil,
  User, ChevronRight, Check
} from 'lucide-react';

import { useAuth } from './context/AuthContext';
import api from './api/axios';
import './App.css';

function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Все заметки');
  const [activeView, setActiveView] = useState('home');

  const [showModal, setShowModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [editingNote, setEditingNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setErrorMessage('');

      const [notesResponse, categoriesResponse] = await Promise.all([
        api.get('/notes'),
        api.get('/categories'),
      ]);

      setNotes(notesResponse.data);
      setCategories(categoriesResponse.data);
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error.response?.data?.message || 'Не удалось загрузить данные'
      );
    } finally {
      setLoading(false);
    }
  }

  function addNotification(message) {
    setNotifications((previous) => [
      { id: Date.now(), message, date: new Date() },
      ...previous,
    ]);
  }

  function openView(view) {
    setActiveView(view);
    setShowNotifications(false);

    if (view === 'notes' || view === 'home') {
      setActiveCategory('Все заметки');
      setSearch('');
    }
  }

  function openCategory(name) {
    setActiveCategory(name);
    setActiveView('notes');
    setSearch('');
  }

  function openCreateModal() {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setCategoryId('');
    setShowModal(true);
  }

  function openEditModal(note) {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
    setCategoryId(note.categoryId ? String(note.categoryId) : '');
    setShowModal(true);
  }

  async function saveNote(event) {
    event.preventDefault();

    if (!title.trim() || !content.trim()) return;

    const noteData = {
      title: title.trim(),
      content: content.trim(),
      categoryId: categoryId ? Number(categoryId) : null,
    };

    try {
      if (editingNote) {
        await api.patch(`/notes/${editingNote.id}`, noteData);
        addNotification(`Изменена заметка «${noteData.title}»`);
      } else {
        await api.post('/notes', noteData);
        addNotification(`Создана заметка «${noteData.title}»`);
      }

      setShowModal(false);
      setEditingNote(null);
      setTitle('');
      setContent('');
      setCategoryId('');

      await loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Не удалось сохранить заметку');
    }
  }

  async function createCategory(event) {
    event.preventDefault();

    if (!newCategoryName.trim()) return;

    try {
      const name = newCategoryName.trim();

      await api.post('/categories', { name });

      setNewCategoryName('');
      setShowCategoryModal(false);

      await loadData();
      addNotification(`Создана категория «${name}»`);
    } catch (error) {
      alert(error.response?.data?.message || 'Не удалось создать категорию');
    }
  }

  async function deleteNote(id) {
    if (!window.confirm('Удалить эту заметку?')) return;

    try {
      const note = notes.find((item) => item.id === id);

      await api.delete(`/notes/${id}`);

      addNotification(`Удалена заметка «${note?.title || ''}»`);
      await loadData();
    } catch (error) {
      alert(error.response?.data?.message || 'Не удалось удалить заметку');
    }
  }

  function handleLogout() {
    logout();
    navigate('/', { replace: true });
  }

  function getCategoryName(note) {
    return note.category?.name || 'Без категории';
  }

  function getCategoryColor(note) {
    const name = getCategoryName(note);

    if (name === 'Учёба') return 'purple';
    if (name === 'Работа') return 'blue';
    if (name === 'Личное') return 'orange';

    const colors = ['purple', 'blue', 'orange'];
    return colors[(note.category?.id || 0) % colors.length];
  }

  function formatDate(date) {
    if (!date) return '';

    return new Date(date).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  const userName = user?.name || 'Пользователь';
  const userEmail = user?.email || 'Личный аккаунт';
  const userInitial = userName.charAt(0).toUpperCase();

  const uncategorizedCount = notes.filter(
    (note) => !note.category
  ).length;

  const categoryNames = [
    'Все заметки',
    ...categories.map((category) => category.name),
  ];

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.content.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === 'Все заметки' ||
      getCategoryName(note) === activeCategory;

    return matchesSearch && matchesCategory;
  });

  function getCategoryCount(name) {
    if (name === 'Без категории') return uncategorizedCount;

    return notes.filter((note) => getCategoryName(note) === name).length;
  }

  const pageTitles = {
    home: 'Главная',
    notes: 'Мои заметки',
    categories: 'Категории',
    settings: 'Настройки',
  };

  const categoryCardStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
    position: 'relative',
    textAlign: 'left',
    padding: 20,
    minHeight: 145,
    background: '#24232d',
    border: '1px solid #393744',
    borderRadius: 12,
    color: 'white',
    cursor: 'pointer',
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <StickyNote size={23} />
          </div>
          <span>notely<span className="logo-dot">.</span></span>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">МЕНЮ</p>

          <button
            className={`nav-item ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => openView('home')}
          >
            <LayoutDashboard size={19} />
            Главная
          </button>

          <button
            className={`nav-item ${activeView === 'notes' ? 'active' : ''}`}
            onClick={() => openView('notes')}
          >
            <StickyNote size={19} />
            Мои заметки
          </button>

          <button
            className={`nav-item ${activeView === 'categories' ? 'active' : ''}`}
            onClick={() => openView('categories')}
          >
            <Folder size={19} />
            Категории
          </button>
        </div>

        <div className="sidebar-section categories-menu">
          <p className="sidebar-label">КАТЕГОРИИ</p>

          {categories.map((category) => (
            <button
              key={category.id}
              className="category-link"
              onClick={() => openCategory(category.name)}
            >
              <span className="category-dot purple-dot" />
              {category.name}
            </button>
          ))}

          {categories.length === 0 && (
            <p style={{ color: '#888', fontSize: 13 }}>
              Категорий пока нет
            </p>
          )}
        </div>

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${activeView === 'settings' ? 'active' : ''}`}
            onClick={() => openView('settings')}
          >
            <Settings size={19} />
            Настройки
          </button>

          <div className="profile">
            <div className="avatar">{userInitial}</div>
            <div className="profile-info">
              <strong>{userName}</strong>
              <span>{userEmail}</span>
            </div>
            <button
              type="button"
              className="logout-button"
              title="Выйти из аккаунта"
              onClick={handleLogout}
            >
              <LogOut size={19} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            Рабочее пространство / <span>{pageTitles[activeView]}</span>
          </div>

          <div style={{ position: 'relative' }}>
            <button
              className="notification-button"
              onClick={() => setShowNotifications((value) => !value)}
            >
              <Bell size={20} />
              {notifications.length > 0 && <span />}
            </button>

            {showNotifications && (
              <div style={{
                position: 'absolute',
                top: 48,
                right: 0,
                width: 310,
                maxWidth: '85vw',
                background: '#24232d',
                border: '1px solid #393744',
                borderRadius: 12,
                padding: 16,
                zIndex: 20,
                color: 'white',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}>
                  <strong>Уведомления</strong>
                  <button
                    onClick={() => setShowNotifications(false)}
                    style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer' }}
                  >
                    <X size={18} />
                  </button>
                </div>

                {notifications.length === 0 ? (
                  <p style={{ color: '#aaa', fontSize: 14 }}>
                    Пока уведомлений нет.
                  </p>
                ) : (
                  <>
                    {notifications.slice(0, 10).map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: '10px 0',
                          borderTop: '1px solid #393744',
                          fontSize: 13,
                        }}
                      >
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Check size={16} color="#9b8afb" />
                          {item.message}
                        </div>
                        <span style={{ color: '#999', fontSize: 11, marginLeft: 24 }}>
                          {item.date.toLocaleTimeString('ru-RU', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    ))}

                    <button
                      onClick={() => setNotifications([])}
                      style={{
                        marginTop: 10,
                        background: 'none',
                        border: 'none',
                        color: '#a99afc',
                        cursor: 'pointer',
                      }}
                    >
                      Очистить уведомления
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        <div className="content">
          {activeView === 'home' && (
            <>
              <section className="welcome">
                <div>
                  <p className="eyebrow">ТВОЁ ПРОСТРАНСТВО</p>
                  <h1>Добро пожаловать, {userName}! 👋</h1>
                  <p className="welcome-description">
                    Все твои мысли и идеи в одном месте.
                  </p>
                </div>
                <button className="create-button" onClick={openCreateModal}>
                  <Plus size={19} />
                  Новая заметка
                </button>
              </section>

              <section className="stats">
                <div className="stat-card">
                  <div className="stat-icon purple-bg"><StickyNote size={21} /></div>
                  <div><span>Всего заметок</span><strong>{notes.length}</strong></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue-bg"><Folder size={21} /></div>
                  <div><span>Категорий</span><strong>{categories.length}</strong></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon orange-bg"><StickyNote size={21} /></div>
                  <div><span>Без категории</span><strong>{uncategorizedCount}</strong></div>
                </div>
              </section>

              <NotesSection {...{
                notes: filteredNotes, loading, search, setSearch,
                activeCategory, setActiveCategory, categoryNames,
                openCreateModal, openEditModal, deleteNote,
                getCategoryName, getCategoryColor, formatDate,
              }} />
            </>
          )}

          {activeView === 'notes' && (
            <>
              <section className="welcome">
                <div>
                  <p className="eyebrow">ТВОИ ЗАПИСИ</p>
                  <h1>{activeCategory === 'Все заметки' ? 'Мои заметки' : activeCategory}</h1>
                  <p className="welcome-description">
                    {activeCategory === 'Все заметки'
                      ? `Всего заметок: ${notes.length}`
                      : `Заметки в категории «${activeCategory}»`}
                  </p>
                </div>
                <button className="create-button" onClick={openCreateModal}>
                  <Plus size={19} />
                  Новая заметка
                </button>
              </section>

              <NotesSection {...{
                notes: filteredNotes, loading, search, setSearch,
                activeCategory, setActiveCategory, categoryNames,
                openCreateModal, openEditModal, deleteNote,
                getCategoryName, getCategoryColor, formatDate,
              }} />
            </>
          )}

          {activeView === 'categories' && (
            <>
              <section className="welcome">
                <div>
                  <p className="eyebrow">ОРГАНИЗАЦИЯ</p>
                  <h1>Категории</h1>
                  <p className="welcome-description">
                    Создавай категории и распределяй по ним свои заметки.
                  </p>
                </div>

                <button
                  className="create-button"
                  onClick={() => setShowCategoryModal(true)}
                >
                  <Plus size={19} />
                  Создать категорию
                </button>
              </section>

              <section className="stats">
                <div className="stat-card">
                  <div className="stat-icon purple-bg"><Folder size={21} /></div>
                  <div><span>Всего категорий</span><strong>{categories.length}</strong></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon blue-bg"><StickyNote size={21} /></div>
                  <div><span>Всего заметок</span><strong>{notes.length}</strong></div>
                </div>
              </section>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: 16,
                marginTop: 25,
              }}>
                <button
                  onClick={() => openCategory('Все заметки')}
                  style={categoryCardStyle}
                >
                  <Folder size={25} color="#a99afc" />
                  <strong>Все заметки</strong>
                  <span>{notes.length} заметок</span>
                  <ChevronRight size={18} />
                </button>

                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => openCategory(category.name)}
                    style={categoryCardStyle}
                  >
                    <Folder size={25} color="#a99afc" />
                    <strong>{category.name}</strong>
                    <span>{getCategoryCount(category.name)} заметок</span>
                    <ChevronRight size={18} />
                  </button>
                ))}

                <button
                  onClick={() => openCategory('Без категории')}
                  style={categoryCardStyle}
                >
                  <Folder size={25} color="#a99afc" />
                  <strong>Без категории</strong>
                  <span>{uncategorizedCount} заметок</span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </>
          )}

          {activeView === 'settings' && (
            <>
              <section className="welcome">
                <div>
                  <p className="eyebrow">АККАУНТ</p>
                  <h1>Настройки</h1>
                  <p className="welcome-description">
                    Информация о твоём аккаунте.
                  </p>
                </div>
              </section>

              <div style={{
                maxWidth: 600,
                background: '#24232d',
                border: '1px solid #393744',
                borderRadius: 14,
                padding: 24,
                marginTop: 20,
                color: 'white',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 25 }}>
                  <div className="avatar" style={{ width: 55, height: 55, fontSize: 22 }}>
                    {userInitial}
                  </div>
                  <div>
                    <h2 style={{ margin: 0 }}>{userName}</h2>
                    <span style={{ color: '#aaa', fontSize: 13 }}>Личный аккаунт</span>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #393744', paddingTop: 18 }}>
                  <p style={{ color: '#aaa', fontSize: 13 }}>Имя пользователя</p>
                  <strong>{userName}</strong>

                  <p style={{ color: '#aaa', fontSize: 13, marginTop: 20 }}>Электронная почта</p>
                  <strong>{userEmail}</strong>

                  <p style={{ color: '#aaa', fontSize: 13, marginTop: 20 }}>Роль аккаунта</p>
                  <strong>{user?.role || 'user'}</strong>
                </div>

                <button className="create-button" onClick={handleLogout} style={{ marginTop: 30 }}>
                  <LogOut size={18} />
                  Выйти из аккаунта
                </button>
              </div>
            </>
          )}

          {errorMessage && (
            <div className="empty-state">
              <p>{errorMessage}</p>
              <button className="create-button" onClick={loadData}>Повторить</button>
            </div>
          )}
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <form
            className="modal"
            onSubmit={saveNote}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <h2>{editingNote ? 'Редактировать заметку' : 'Новая заметка'}</h2>
              <button type="button" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <label>Название</label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Название заметки..."
              required
            />

            <label>Содержание</label>
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="О чём хочешь записать?"
              required
              rows={5}
            />

            <label>Категория</label>
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">Без категории</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <button className="create-button modal-submit" type="submit">
              <Plus size={18} />
              {editingNote ? 'Сохранить изменения' : 'Создать заметку'}
            </button>
          </form>
        </div>
      )}

      {showCategoryModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowCategoryModal(false)}
        >
          <form
            className="modal"
            onSubmit={createCategory}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <h2>Новая категория</h2>
              <button
                type="button"
                onClick={() => setShowCategoryModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <label>Название категории</label>
            <input
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              placeholder="Например: Работа"
              minLength={2}
              required
              autoFocus
            />

            <button
              className="create-button modal-submit"
              type="submit"
            >
              <Plus size={18} />
              Создать категорию
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

function NotesSection({
  notes,
  loading,
  search,
  setSearch,
  activeCategory,
  setActiveCategory,
  categoryNames,
  openCreateModal,
  openEditModal,
  deleteNote,
  getCategoryName,
  getCategoryColor,
  formatDate,
}) {
  return (
    <section className="notes-section">
      <div className="notes-heading">
        <div>
          <h2>Мои заметки</h2>
          <p>Управляй своими записями и идеями</p>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Поиск заметок..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <div className="filters">
        {categoryNames.map((item) => (
          <button
            key={item}
            className={`filter-button ${activeCategory === item ? 'selected' : ''}`}
            onClick={() => setActiveCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="notes-grid">
        {loading ? (
          <div className="empty-state"><p>Загружаем заметки...</p></div>
        ) : (
          <>
            {notes.map((note) => (
              <article className={`note-card ${getCategoryColor(note)}`} key={note.id}>
                <div className="note-top">
                  <span className="note-category">{getCategoryName(note)}</span>

                  <div className="note-actions">
                    <button title="Редактировать" onClick={() => openEditModal(note)}>
                      <Pencil size={17} />
                    </button>
                    <button title="Удалить" onClick={() => deleteNote(note.id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <h3>{note.title}</h3>
                <p className="note-content">{note.content}</p>

                <div className="note-footer">
                  <span>
                    <Clock size={14} />
                    {formatDate(note.createdAt)}
                  </span>
                </div>
              </article>
            ))}

            {notes.length === 0 && (
              <div className="empty-state">
                <StickyNote size={30} />
                <h3>Заметок пока нет</h3>
                <p>Попробуй изменить поиск или создать новую заметку.</p>
                <button className="create-button" onClick={openCreateModal}>
                  <Plus size={18} />
                  Создать заметку
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default App;
