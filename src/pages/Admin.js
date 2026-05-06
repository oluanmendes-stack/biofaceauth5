import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentSession } from '../services/supabase';

function Admin() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('admin');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [usuarios, setUsuarios] = useState([]);

  useEffect(() => {
    const checkAdminAndLoad = async () => {
      try {
        const session = await getCurrentSession();
        if (!session.authenticated || session.user.funcao !== 'admin') {
          navigate('/home');
          return;
        }

        setIsAdmin(true);

        // Buscar usuários reais
        const { supabase } = require('../services/supabase');
        const { data, error } = await supabase
          .from('usuarios')
          .select('*')
          .order('criado_em', { ascending: false });

        if (data) {
          setUsuarios(data.map(u => ({
            id: u.id,
            nome: u.nome_completo,
            email: u.email,
            status: 'Ativo',
            criado: new Date(u.criado_em).toLocaleDateString('pt-BR')
          })));
        }
      } catch (error) {
        console.error('Erro no Admin:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminAndLoad();
  }, [navigate]);

  if (isLoading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>Carregando painel admin...</div>;
  }

  if (!isAdmin) {
    return null;
  }

  const handleNavClick = (navItem) => {
    setActiveNav(navItem);
    switch(navItem) {
      case 'home':
        navigate('/home');
        break;
      case 'autenticacao':
        navigate('/autenticacao');
        break;
      case 'resultado':
        navigate('/resultado');
        break;
      default:
        break;
    }
  };

  const handleDeleteUsuario = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      const { supabase } = require('../services/supabase');
      const { error } = await supabase.from('usuarios').delete().eq('id', id);
      if (!error) {
        setUsuarios(usuarios.filter(u => u.id !== id));
      } else {
        alert('Erro ao excluir usuário: ' + error.message);
      }
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-header">
        <div className="upload-header-logo">
          <img src="/logo.webp" alt="BioFace" className="header-logo-small" />
        </div>
        <div className="upload-header-title">Administração</div>
        <button className="header-icon-btn" onClick={() => navigate('/')} title="Sair">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 8 20 12 16 16"></polyline>
            <line x1="12" y1="12" x2="20" y2="12"></line>
          </svg>
        </button>
      </div>

      <div className="upload-content">
        <div className="upload-section-title">Gerenciamento de Usuários</div>
        <div className="upload-section-subtitle">Total de {usuarios.length} usuários cadastrados</div>

        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Status</th>
                <th>Criado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario.id}>
                  <td>{usuario.nome}</td>
                  <td>{usuario.email}</td>
                  <td>
                    <span className={`status-badge ${usuario.status.toLowerCase()}`}>
                      {usuario.status}
                    </span>
                  </td>
                  <td>{usuario.criado}</td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-action delete"
                        onClick={() => handleDeleteUsuario(usuario.id)}
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-label">Total de Usuários</div>
            <div className="stat-value">{usuarios.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Registros Reais</div>
            <div className="stat-value">{usuarios.length}</div>
          </div>
        </div>
      </div>

      <div className="bottom-nav">
        <div
          className={`nav-item ${activeNav === 'home' ? 'active' : ''}`}
          onClick={() => handleNavClick('home')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <div>Início</div>
        </div>
        <div
          className={`nav-item ${activeNav === 'autenticacao' ? 'active' : ''}`}
          onClick={() => handleNavClick('autenticacao')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <div>Facial</div>
        </div>
        <div
          className={`nav-item ${activeNav === 'resultado' ? 'active' : ''}`}
          onClick={() => handleNavClick('resultado')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          <div>Fotos</div>
        </div>
        <div
          className={`nav-item ${activeNav === 'admin' ? 'active' : ''}`}
          onClick={() => handleNavClick('admin')}
        >
          <svg className="nav-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"></circle>
            <path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m2.12 8.12l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m2.12-8.12l4.24-4.24"></path>
          </svg>
          <div>Admin</div>
        </div>
      </div>
    </div>
  );
}

export default Admin;
