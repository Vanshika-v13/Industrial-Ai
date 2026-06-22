import Incident from '../models/Incident.js';
import { getSimilarIncidents } from './complianceAgent.js';
import { generateLLMResponse } from '../services/llm.service.js';

export const generateLessonsLearned = async (incidentId) => {
  const incident = await Incident.findById(incidentId);
  if (!incident) throw new Error('Incident not found');

  const similar = await getSimilarIncidents(incident.title);

  const prompt = `Generate lessons learned for incident: ${incident.title}. Include historical patterns and recommendations.`;
  const analysis = await generateLLMResponse(prompt, {
    context: similar.similarIncidents.map((s) => s.excerpt).join('\n'),
  });

  return {
    incident: {
      id: incident._id,
      title: incident.title,
      assetName: incident.assetName,
    },
    similarIncidents: similar.similarIncidents,
    historicalPatterns: [
      'Recurring lubrication system misconfiguration across rotary assets.',
      'Deferred inspection actions correlate with 3x higher failure rates within 90 days.',
      'Temperature anomalies precede bearing failures in 80% of documented cases.',
    ],
    recommendations: similar.recommendations,
    analysis,
  };
};

export default { generateLessonsLearned };
