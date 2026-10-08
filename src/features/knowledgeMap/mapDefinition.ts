import { ALL_QUESTION_BANK_TOPICS, type TopicDefinition } from '../../data/questionBank/topicStructure';

export interface MapNode { id: string; name: string; sectionId: string; sectionName: string; x: number; y: number }
export interface SubjectMap { subjectId: string; width: number; height: number; nodes: MapNode[]; links: [string, string][] }
/** Section relationships only. No prerequisites or learning order are asserted. */
export function defineKnowledgeMaps(topics: readonly TopicDefinition[]): SubjectMap[] {
  return ['history', 'math_literacy'].map(subjectId => {
    const own = topics.filter(t => t.subjectId === subjectId);
    const sections = [...new Set(own.map(t => t.sectionId))];
    const pitch = Math.max(640, ...sections.map(id => own.filter(t => t.sectionId === id).length * 84 + 240));
    const nodes: MapNode[] = [], links: [string,string][] = [];
    sections.forEach((sectionId, index) => {
      const group = own.filter(t => t.sectionId === sectionId);
      const radius = Math.max(150, group.length * 42);
      group.forEach((topic, i) => {
        const angle = -Math.PI / 2 + i * 2 * Math.PI / group.length;
        nodes.push({id:topic.id,name:topic.name,sectionId,sectionName:topic.sectionName,
          x:pitch * (index % 2 + .5) + Math.cos(angle) * radius,
          y:pitch * (Math.floor(index / 2) + .5) + Math.sin(angle) * radius});
        // A sparse ring, never a linear progression or prerequisite arrow.
        if (group.length > 1 && (group.length > 2 || i === 0)) links.push([topic.id,group[(i+1)%group.length].id]);
      });
    });
    return {subjectId,width:pitch*2,height:pitch*Math.max(1,Math.ceil(sections.length/2)),nodes,links};
  });
}
export const KNOWLEDGE_MAPS = defineKnowledgeMaps(ALL_QUESTION_BANK_TOPICS);
