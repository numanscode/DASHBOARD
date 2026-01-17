import React, { useState, useMemo } from 'react';
import { Project, ProjectStatus, STATUS_COLORS } from '../types';
import { Trash2, Edit2, Tag, Filter, X } from 'lucide-react';

interface ProjectGridProps {
  projects: Project[];
  onDelete: (id: string) => void;
  onEdit: (project: Project) => void;
}

const ProjectGrid: React.FC<ProjectGridProps> = ({ projects, onDelete, onEdit }) => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Derive all unique tags from current projects
  const allTags = useMemo(() => {
    const tags = new Set<string>();
    projects.forEach(p => p.tags?.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }, [projects]);

  // Filter logic
  const filteredProjects = projects.filter(p => {
    if (selectedTags.length === 0) return true;
    return selectedTags.every(t => (p.tags || []).includes(t));
  });

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border border-dashed border-red-900/30 rounded text-red-900 font-mono">
        <span>NO ACTIVE PROJECTS</span>
        <span className="text-xs mt-2 opacity-50">INITIATE NEW SEQUENCE</span>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col h-full">
      
      {/* Filter Bar */}
      {(allTags.length > 0) && (
        <div className="mb-4 flex flex-wrap gap-2 items-center px-2 animate-[fadeIn_0.3s_ease-out]">
          <div className="text-[10px] uppercase font-bold text-gray-500 mr-2 flex items-center gap-1">
             <Filter size={10} /> Filters:
          </div>
          {allTags.map(tag => {
            const isActive = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`
                  px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 border
                  ${isActive 
                    ? 'bg-red-600 border-red-500 text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]' 
                    : 'bg-black/30 border-red-900/30 text-gray-500 hover:border-red-500/50 hover:text-red-400'}
                `}
              >
                {tag}
              </button>
            );
          })}
          {selectedTags.length > 0 && (
            <button 
              onClick={() => setSelectedTags([])}
              className="ml-auto text-[10px] text-red-500 hover:text-white flex items-center gap-1 uppercase"
            >
              <X size={10} /> Clear
            </button>
          )}
        </div>
      )}

      {/* Header */}
      <div className="grid grid-cols-12 gap-4 px-4 py-2 text-[10px] uppercase tracking-widest text-gray-600 font-bold border-b border-red-900/20 bg-black/20 backdrop-blur-sm sticky top-0 z-10">
        <div className="col-span-4 pl-2">Designation / Tags</div>
        <div className="col-span-2">Class</div>
        <div className="col-span-2">Meta</div>
        <div className="col-span-2">Signal</div>
        <div className="col-span-2 text-right">Ops</div>
      </div>
      
      {/* Scrollable List */}
      <div className="space-y-2 overflow-y-auto pr-2 flex-1 pb-4 custom-scrollbar">
        {filteredProjects.length === 0 ? (
          <div className="text-center py-12 text-gray-600 font-mono text-xs">NO MATCHING SEQUENCES FOUND</div>
        ) : (
          filteredProjects.map((p) => (
            <ProjectRow key={p.id} project={p} onDelete={onDelete} onEdit={onEdit} />
          ))
        )}
      </div>
    </div>
  );
};

const ProjectRow: React.FC<{ 
  project: Project; 
  onDelete: (id: string) => void;
  onEdit: (project: Project) => void;
}> = ({ project, onDelete, onEdit }) => {
  return (
    <div className="group grid grid-cols-12 gap-4 items-center px-4 py-4 bg-[#0a0505] hover:bg-red-950/10 border border-red-900/10 hover:border-red-500/50 rounded-lg transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,0,0,0.05)]">
      
      {/* Name & Tags */}
      <div className="col-span-4 flex flex-col justify-center space-y-1.5 pl-2">
        <span className="text-sm font-semibold text-gray-200 group-hover:text-white truncate font-sans tracking-wide">
          {project.name}
        </span>
        <div className="flex flex-wrap gap-1">
          {project.tags && project.tags.length > 0 ? (
            project.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-sm bg-red-900/20 text-red-400/80 border border-red-900/30 uppercase">
                {tag}
              </span>
            ))
          ) : (
            <span className="text-[9px] text-gray-700 font-mono">NO TAGS</span>
          )}
          {project.tags && project.tags.length > 3 && (
            <span className="text-[9px] text-gray-700 px-1">+{project.tags.length - 3}</span>
          )}
        </div>
      </div>

      {/* Type */}
      <div className="col-span-2">
        <span className="px-2 py-1 text-[10px] font-bold uppercase border border-red-900/30 text-gray-400 bg-black/40 rounded-md tracking-wider">
          {project.type}
        </span>
      </div>

      {/* BPM/Key */}
      <div className="col-span-2 font-mono text-xs text-gray-400 flex flex-col">
        <span>{project.bpm} BPM</span>
        <span className="text-[10px] text-red-900 opacity-70">{project.key}</span>
      </div>

      {/* Status */}
      <div className="col-span-2">
        <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${project.status === 'DONE' || project.status === 'SOLD' ? 'bg-red-500 shadow-[0_0_8px_#ff0000]' : 'bg-gray-800 border border-gray-700'}`}></div>
            <span className={`text-[10px] font-bold tracking-widest ${STATUS_COLORS[project.status]}`}>
            {project.status}
            </span>
        </div>
        
        {/* Progress Bar Visual based on Status */}
        <div className="w-16 h-1 bg-gray-900 mt-2 rounded-full overflow-hidden">
            <div 
                className={`h-full ${project.status === 'SOLD' ? 'bg-red-500' : project.status === 'DONE' ? 'bg-red-600' : 'bg-red-900'} transition-all duration-500`} 
                style={{ width: project.status === 'SOLD' ? '100%' : project.status === 'DONE' ? '100%' : project.status === 'HOLD' ? '10%' : '50%' }}
            ></div>
        </div>
      </div>

      {/* Actions */}
      <div className="col-span-2 flex justify-end items-center space-x-2 opacity-30 group-hover:opacity-100 transition-all duration-200">
        <button 
          onClick={() => onEdit(project)}
          className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          title="Edit Details"
        >
          <Edit2 size={14} />
        </button>
        <button 
          onClick={() => onDelete(project.id)}
          className="p-2 text-red-900 hover:text-red-500 hover:bg-red-950/30 rounded-lg transition-colors"
          title="Delete Sequence"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
};

export default ProjectGrid;
