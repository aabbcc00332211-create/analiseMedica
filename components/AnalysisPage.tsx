import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';
import { User } from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import { LungsIcon } from './icons/LungsIcon';
import { UploadIcon } from './icons/UploadIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { LogoutIcon } from './icons/LogoutIcon';

interface AnalysisPageProps {
  user: User;
  onLogout: () => void;
}

const AnalysisPage: React.FC<AnalysisPageProps> = ({ user, onLogout }) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setAnalysis('');
        setError('');
      } else {
        setError('Por favor, selecione um arquivo de imagem válido.');
        setImageFile(null);
        setImagePreview(null);
      }
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (!imageFile) {
      setError('Por favor, selecione uma imagem para analisar.');
      return;
    }

    setIsLoading(true);
    setError('');
    setAnalysis('');

    try {
      const base64Image = await fileToBase64(imageFile);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      const imagePart = {
        inlineData: {
            mimeType: imageFile.type,
            data: base64Image,
        },
      };

      const prompt = `
        Você é um assistente de IA especializado em radiologia. Analise a seguinte imagem de radiografia pulmonar.
        Forneça um relatório estruturado e detalhado. Siga estritamente este formato:
        
        **Observações Gerais:** (Descreva a qualidade da imagem e uma visão geral)
        **Campos Pulmonares:** (Analise a transparência, presença de infiltrados, nódulos, massas ou outras opacidades)
        **Silhueta Cardíaca e Mediastino:** (Avalie o tamanho e contorno do coração e do mediastino)
        **Diafragma e Seios Costofrênicos:** (Observe a forma do diafragma e se os seios costofrênicos estão livres)
        **Estruturas Ósseas Visíveis:** (Comente sobre qualquer anormalidade nas costelas, clavículas ou coluna visível)
        **Conclusão Preliminar:** (Resuma os achados principais e possíveis impressões diagnósticas)

        **AVISO IMPORTANTE:** Este relatório é gerado por IA e serve apenas como uma ferramenta de auxílio. A interpretação final e o diagnóstico devem ser realizados por um radiologista qualificado.
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, {text: prompt}] },
      });

      setAnalysis(response.text);

    } catch (err) {
      console.error(err);
      setError('Ocorreu um erro ao analisar a imagem. Verifique sua chave de API e tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile]);
  
  const formattedAnalysis = analysis.split('**').map((part, index) => {
    if (index % 2 === 1) {
        return <strong key={index} className="text-sky-400 block mt-4 mb-1">{part.replace(/:/g, '')}</strong>;
    }
    return part.split('*').map((subPart, subIndex) => 
        subIndex % 2 === 1 ? <em key={subIndex}>{subPart}</em> : <span key={subIndex}>{subPart}</span>
    );
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <LungsIcon className="h-8 w-8 text-sky-400" />
          <h1 className="text-xl font-bold text-white">Leitor de Radiografia AI</h1>
        </div>
        <div className="flex items-center gap-4">
            <span className="text-slate-400 hidden sm:block">Bem-vindo(a), {user.name}</span>
            <button onClick={onLogout} className="flex items-center gap-2 bg-slate-700 hover:bg-red-500/80 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300">
                <LogoutIcon className="h-5 w-5"/>
                <span className="hidden sm:block">Sair</span>
            </button>
        </div>
      </header>

      <main className="p-4 sm:p-8">
        <div className="flex flex-col gap-8 max-w-4xl mx-auto">
          {/* Seção de Upload */}
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 flex flex-col">
            <h2 className="text-2xl font-semibold mb-4 text-white">1. Carregar Imagem do Exame</h2>
            <div className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-slate-600 rounded-lg p-6 text-center bg-slate-800/50 min-h-[300px]">
              {imagePreview ? (
                <img src={imagePreview} alt="Pré-visualização da radiografia" className="max-h-80 w-auto object-contain rounded-lg shadow-lg"/>
              ) : (
                <div className="text-slate-400">
                  <UploadIcon className="h-16 w-16 mx-auto mb-4 text-slate-500"/>
                  <p className="font-semibold">Arraste e solte a imagem aqui</p>
                  <p className="text-sm my-2">ou</p>
                  <label htmlFor="file-upload" className="cursor-pointer font-medium text-sky-400 hover:text-sky-300">
                    <span>Selecione um arquivo</span>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                  </label>
                  <p className="text-xs mt-2 text-slate-500">PNG, JPG, DICOM (como imagem), etc.</p>
                </div>
              )}
            </div>
            <button
              onClick={handleAnalyze}
              disabled={!imageFile || isLoading}
              className="mt-6 w-full flex items-center justify-center gap-3 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analisando...
                </>
              ) : (
                <>
                  <SparklesIcon className="h-6 w-6"/>
                  Analisar Imagem
                </>
              )}
            </button>
            {error && <p className="text-red-400 text-center mt-4">{error}</p>}
          </div>

          {/* Seção de Resultados */}
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <h2 className="text-2xl font-semibold mb-4 text-white">2. Relatório da Análise</h2>
            <div className="bg-slate-900 p-4 rounded-lg min-h-[400px] border border-slate-700 overflow-y-auto prose prose-invert prose-sm max-w-none">
              {isLoading && <p className="text-slate-400 text-center pt-4">Aguardando análise da IA...</p>}
              {!isLoading && !analysis && (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center">
                    <LungsIcon className="h-16 w-16 mb-4"/>
                    <p>O relatório da análise aparecerá aqui após o processamento.</p>
                </div>
              )}
              {analysis && <div className="text-slate-300 leading-relaxed whitespace-pre-wrap">{formattedAnalysis}</div>}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AnalysisPage;