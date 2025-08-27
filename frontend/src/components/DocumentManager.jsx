// src/components/DocumentManager.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Chatbot from './Chatbot';

function DocumentManager() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [error, setError] = useState('');
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://127.0.0.1:8000/documents', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDocuments(response.data);
        } catch (error) {
            console.error("Failed to fetch documents:", error);
            setError("Could not load your documents.");
        }
    };

    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    const handleFileUpload = async () => {
        if (!selectedFile) {
            setError('Please select a file first.');
            return;
        }
        setUploading(true);
        setError('');
        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://127.0.0.1:8000/documents/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            setSelectedFile(null);
            document.getElementById('file-input').value = null;
            fetchDocuments(); // Refresh the document list after upload
        } catch (err) {
            setError(err.response?.data?.detail || 'File upload failed.');
            console.error(err);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="container" style={{padding: '3rem', textAlign: 'left'}}>
            {/* --- UPLOAD SECTION --- */}
            <div className="upload-section dashboard-card" style={{marginBottom: '2rem'}}>
                <h2>Upload New Health Record</h2>
                <p>Upload an image (JPG, PNG), PDF, or Word (DOCX) file.</p>
                <input 
                    id="file-input"
                    type="file" 
                    onChange={handleFileChange} 
                    accept="image/*,application/pdf,.doc,.docx"
                />
                <button onClick={handleFileUpload} disabled={uploading} className="btn btn-primary" style={{marginTop: '1rem'}}>
                    {uploading ? 'Processing...' : 'Upload and Extract Text'}
                </button>
                {error && <p className="error-message">{error}</p>}
            </div>
            
            {/* --- THIS SECTION DISPLAYS YOUR UPLOADED DOCUMENTS --- */}
            <div className="documents-list-section">
                <h2>Your Uploaded Documents</h2>
                {documents.length > 0 ? (
                    documents.map(doc => (
                        <div key={doc.id} className="dashboard-card" style={{marginTop: '1rem'}}>
                            <h3>{doc.filename}</h3>
                            <div style={{
                                background: '#f0f0f0', padding: '1rem', borderRadius: '8px',
                                marginTop: '1rem', maxHeight: '200px', overflowY: 'auto',
                                whiteSpace: 'pre-wrap', border: '1px solid #ddd', color: '#333'
                            }}>
                                <strong>Extracted Text:</strong>
                                <p>{doc.extracted_text}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p>You have not uploaded any documents yet.</p>
                )}
            </div>

            {/* --- THIS IS THE CHATBOT SECTION --- */}
            <div className="chatbot-section" style={{marginTop: '3rem'}}>
                <h2>Chat With Your Documents</h2>
                <Chatbot />
            </div>
        </div>
    );
}

export default DocumentManager;