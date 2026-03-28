import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function App() {
  const [status, setStatus] = useState("Bağlantı Bekleniyor...");
  const [chartData, setChartData] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);

  // PROGRAM LİSTESİ (Robotun sırayla gideceği noktalar)
  const [programSequence, setProgramSequence] = useState([]);
  
  // Kullanıcının anlık girdiği X, Y, Z değerleri
  const [inputData, setInputData] = useState({ x: 150, y: 0, z: 50, gripper: 90 });

  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = new WebSocket('ws://localhost:8765');
    socketRef.current.onopen = () => setStatus("🟢 Sunucuya Bağlandı!");

    socketRef.current.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "batch_data") {
        console.log("PYTHON'DAN GELEN GRAFİK VERİSİ:", msg.data);
        setChartData(msg.data);
        setTotalSteps(msg.total_steps);
        setStatus("📊 Tüm yörünge hesaplandı, fiziksel hareket başlıyor...");
        setCurrentStep(0);
      } else if (msg.type === "progress") {
        setCurrentStep(msg.step);
        setStatus(`⚙️ Hareket ediliyor... (Adım: ${msg.step} / ${totalSteps})`);
      } else if (msg.type === "completed") {
        setStatus("✅ Program başarıyla tamamlandı!");
      }
    };

    socketRef.current.onclose = () => setStatus("🔴 Bağlantı Koptu!");
    return () => socketRef.current.close();
  }, [totalSteps]);

  const handleChange = (e) => {
    setInputData({ ...inputData, [e.target.name]: Number(e.target.value) });
  };

  // Listeye yeni bir hedef ekleme fonksiyonu
  const handleAddStep = () => {
    setProgramSequence([...programSequence, { ...inputData }]);
  };

  // Listeyi temizleme
  const handleClearSequence = () => {
    setProgramSequence([]);
    setChartData([]);
  };

  // Bütün listeyi tek bir paket olarak Python'a yollama
  const handleRunProgram = () => {
    if (programSequence.length === 0) {
      alert("Lütfen önce listeye en az bir hedef (adım) ekleyin!");
      return;
    }
    
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      setStatus("⏳ Ters Kinematik ve Dinamikler hesaplanıyor...");
      
      // Oluşturduğumuz diziyi "sequence" anahtarıyla Python'a fırlatıyoruz
      socketRef.current.send(JSON.stringify({ sequence: programSequence }));
    } else {
      alert("Sunucuya bağlı değilsiniz!");
    }
  };

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
      
      <div style={{ backgroundColor: '#f4f4f4', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Sistem Durumu: <strong>{status}</strong></h3>
        {totalSteps > 0 && (
          <div style={{ width: '100%', backgroundColor: '#ddd', height: '20px', borderRadius: '10px' }}>
            <div style={{ width: `${(currentStep / totalSteps) * 100}%`, backgroundColor: '#4caf50', height: '100%', borderRadius: '10px', transition: 'width 0.1s linear' }}></div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '20px' }}>
        {/* SOL TARAF: GİRDİ PANELİ */}
        <div style={{ flex: 1, backgroundColor: '#e9ecef', padding: '20px', borderRadius: '8px' }}>
          <h3>🎯 Hedef Ekle (IK)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label>X Koordinatı (mm): <input type="number" name="x" value={inputData.x} onChange={handleChange} /></label>
            <label>Y Koordinatı (mm): <input type="number" name="y" value={inputData.y} onChange={handleChange} /></label>
            <label>Z Koordinatı (mm): <input type="number" name="z" value={inputData.z} onChange={handleChange} /></label>
            <label>Gripper Açısı (Derece): <input type="number" name="gripper" value={inputData.gripper} onChange={handleChange} /></label>
            
            <button onClick={handleAddStep} style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', marginTop: '10px' }}>
              ➕ Listeye Ekle
            </button>
          </div>
        </div>

        {/* SAĞ TARAF: PROGRAM LİSTESİ */}
        <div style={{ flex: 1, backgroundColor: '#fff', border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
          <h3>📋 Görev Listesi</h3>
          {programSequence.length === 0 ? (
            <p style={{ color: '#777' }}>Henüz hedef eklenmedi.</p>
          ) : (
            <ol style={{ paddingLeft: '20px' }}>
              {programSequence.map((step, index) => (
                <li key={index} style={{ marginBottom: '5px' }}>
                  <strong>X:</strong> {step.x}, <strong>Y:</strong> {step.y}, <strong>Z:</strong> {step.z} | <strong>Gripper:</strong> {step.gripper}°
                </li>
              ))}
            </ol>
          )}
          
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button onClick={handleRunProgram} style={{ flex: 2, padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              ▶️ Programı Çalıştır
            </button>
            <button onClick={handleClearSequence} style={{ flex: 1, padding: '10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
              🗑️ Temizle
            </button>
          </div>
        </div>
      </div>

      {/* GRAFİK */}
      {chartData.length > 0 && (
        <div style={{ marginTop: '40px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', overflowX: 'auto' }}>
          <h3>📈 Torque Analysis of the Entire Sequence (Nm)</h3>
          
          {/* ResponsiveContainer yerine doğrudan LineChart içine width ve height verdik */}
          <LineChart 
            width={900} 
            height={400} 
            data={chartData} 
            margin={{ top: 20, right: 30, left: 30, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            
            {/* Konsoldaki veriye uygun olarak dataKey="time" yapıldı */}
            <XAxis dataKey="time" />
            <YAxis label={{ value: 'Torque (Nm)', angle: -90, position: 'insideLeft', offset: -10 }} />
            
            <Tooltip />
            <Legend verticalAlign="top" height={36} />
            
            {/* Çizgiler ve dataKey'ler */}
            <Line type="monotone" dataKey="tau1" stroke="#8884d8" dot={false} strokeWidth={2.5} name="Base (M0)" />
            <Line type="monotone" dataKey="tau2" stroke="#82ca9d" dot={false} strokeWidth={2.5} name="Shoulder (M1)" />
            <Line type="monotone" dataKey="tau3" stroke="#ff7300" dot={false} strokeWidth={2.5} name="Elbow (M2)" />
          </LineChart>
        </div>
      )}
    </div>
  );
}

export default App;