
export interface DiseaseAnalysis {
  plantName: string;
  diseaseName: string;
  diseaseCode: string;
  confidence: string;
  reason: string;
  solution: {
    organic: string[];
    chemical: string[];
    prevention: string[];
  };
  history: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface ScanRecord {
  id: string;
  timestamp: number;
  imageUrl: string;
  analysis: DiseaseAnalysis;
}
