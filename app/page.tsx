'use client';

import { useState } from 'react';
import styles from './page.module.css';

export default function Home() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setResult(null); // Reset result on new file selection
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select an image file first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('image_file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/detect', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Something went wrong with the API call.');
      }

      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1>Object Identifier 🔎</h1>
        <p>Upload an image to identify the main object and get a summary.</p>
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Analyzing...' : 'Identify Object'}
          </button>
        </form>

        {isLoading && <div className={styles.loader}></div>}

        {error && <div className={styles.errorBox}>{error}</div>}

        {result && (
          <div className={styles.resultBox}>
            <h2>Detected Object: <span>{result.object_name}</span></h2>
            <p>{result.summary}</p>
          </div>
        )}
      </div>
    </main>
  );
}