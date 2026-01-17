import React, { useState, useEffect } from 'react';
import { Project, ProjectType, ProjectStatus } from '../types';
import { X, Plus, Hash, FileText } from 'lucide-react';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  editingProject?: Project | null;
}

const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, onSave, editingProject }) => {
  const [formData, setFormData] = useState<Partial<Project>>({
    name: '',
    type: 'beat',
    status: 'WIP',
    bpm: 140,
    key: 'Cmin',
    notes: '',
    tags: []
  });

  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (editingProject) {
      setFormData({
        ...editingProject,
        tags: editingProject.tags || []
      });
    } else {
      setFormData({
        name: '',
        type: 'beat',
        status: 'WIP',
        bpm: 140,
        key: 'Cmin',
        notes: '',
        tags: []
      });
    }
    setTagInput('');
  }, [editingProject, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const project: Project = {
      id: editingProject?.id || crypto.randomUUID(),
      updatedAt: new Date().toISOString(),
      name: formData.name!,
      type: formData.type as ProjectType,
      status: formData.status as ProjectStatus,
      bpm: Number(formData.bpm),
      key: formData.key || 'Cmin',
      notes: formData.notes || '',
      tags: formData.tags || []
    };

    onSave(project);
    onClose();
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags?.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...(prev.tags || []), tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(t => t !== tagToRemove) || []
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md">
      <div className="glass-panel-heavy w-[800px] h-[80vh] p-0 relative animate-[fadeIn_0.2s_ease-out] flex flex-col rounded-xl overflow-hidden shadow-[0_0_50px_rgba(200,0,0,0.1)]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-red-900/30 bg-black/40">
           <div>
             <h2 className="text-2xl font-bold tracking-widest text-white mb-1 uppercase">
               {editingProject ? 'Modify Sequence' : 'Initialize Sequence'}
             </h2>
             <span className="text-[10px] text-red-500 font-mono tracking-widest uppercase opacity-70">
               Secure Terminal Entry // {formData.id?.slice(0,8) || 'NEW_ENTRY'}
             </span>
           </div>
           <button onClick={onClose} className="text-gray-500 hover:text-red-500 transition-colors">
             <X size={24} />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <form id="projectForm" onSubmit={handleSubmit} className="space-y-8">
            
            {/* Main Info Section */}
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-8 space-y-6">
                <div>
                  <label className="block text-[10px] uppercase text-gray-500 mb-2 tracking-widest font-bold">Project Designation</label>
                  <input 
                    autoFocus
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-black/30 border border-red-900/20 text-3xl font-light text-white p-4 focus:border-red-500 focus:outline-none focus:bg-red-950/10 transition-all rounded-lg font-sans placeholder-gray-800"
                    placeholder="UNTITLED SEQUENCE"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase text-gray-500 mb-2 tracking-widest font-bold">BPM</label>
                    <input 
                      type="number" 
                      value={formData.bpm}
                      onChange={(e) => setFormData({...formData, bpm: Number(e.target.value)})}
                      className="w-full bg-black/50 border border-red-900/20 text-gray-100 p-3 rounded text-lg font-mono focus:border-red-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase text-gray-500 mb-2 tracking-widest font-bold">Key Signature</label>
                    <input 
                      type="text" 
                      value={formData.key}
                      onChange={(e) => setFormData({...formData, key: e.target.value})}
                      className="w-full bg-black/50 border border-red-900/20 text-gray-100 p-3 rounded text-lg font-mono focus:border-red-500 focus:outline-none"
                    />
                  </div>
                </div>

                 {/* Tags Input */}
                <div>
                  <label className="block text-[10px] uppercase text-gray-500 mb-2 tracking-widest font-bold flex items-center gap-2">
                    <Hash size={12} /> Data Tags
                  </label>
                  <div className="bg-black/30 border border-red-900/20 p-3 rounded-lg min-h-[60px] flex flex-wrap gap-2 items-center focus-within:border-red-500 transition-colors">
                    {formData.tags?.map(tag => (
                      <span key={tag} className="bg-red-500/10 text-red-400 border border-red-500/30 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 group">
                        {tag}
                        <button type="button" onClick={() => removeTag(tag)} className="hover:text-white"><X size={10} /></button>
                      </span>
                    ))}
                    <input 
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleAddTag}
                      className="bg-transparent text-sm text-white focus:outline-none min-w-[120px] font-mono"
                      placeholder="ADD TAG + ENTER"
                    />
                  </div>
                </div>
              </div>

              {/* Sidebar Controls */}
              <div className="col-span-4 space-y-6">
                 <div className="p-4 bg-red-950/10 border border-red-900/20 rounded-xl space-y-4">
                    <div>
                      <label className="block text-[10px] uppercase text-gray-500 mb-2 tracking-widest font-bold">Classification</label>
                      <select 
                        value={formData.type}
                        onChange={(e) => setFormData({...formData, type: e.target.value as ProjectType})}
                        className="w-full bg-black/50 border border-red-900/20 text-gray-100 p-2 rounded focus:border-red-500 focus:outline-none uppercase text-xs font-bold tracking-wider"
                      >
                        <option value="beat">BEAT</option>
                        <option value="mix">MIX</option>
                        <option value="recording">RECORDING</option>
                      </select>
                   </div>
                   <div>
                      <label className="block text-[10px] uppercase text-gray-500 mb-2 tracking-widest font-bold">Status Signal</label>
                      <select 
                        value={formData.status}
                        onChange={(e) => setFormData({...formData, status: e.target.value as ProjectStatus})}
                        className="w-full bg-black/50 border border-red-900/20 text-gray-100 p-2 rounded focus:border-red-500 focus:outline-none uppercase text-xs font-bold tracking-wider"
                      >
                        <option value="WIP">WIP (ACTIVE)</option>
                        <option value="DONE">DONE (READY)</option>
                        <option value="HOLD">HOLD (FROZEN)</option>
                        <option value="SOLD">SOLD (CLOSED)</option>
                      </select>
                   </div>
                 </div>

                 {/* Visual Decor */}
                 <div className="border border-red-900/10 rounded-xl p-4 flex flex-col items-center justify-center opacity-50">
                    <div className="w-16 h-16 rounded-full border-4 border-red-900/20 border-t-red-500 animate-spin"></div>
                    <span className="text-[9px] mt-2 font-mono text-red-900">SYSTEM IDLE</span>
                 </div>
              </div>
            </div>

            {/* Notes Section */}
            <div className="pt-4 border-t border-red-900/20">
              <label className="block text-[10px] uppercase text-gray-500 mb-3 tracking-widest font-bold flex items-center gap-2">
                <FileText size={12} /> Technical Notes
              </label>
              <div className="relative">
                <textarea 
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full h-48 bg-[#0a0a0a] border border-red-900/20 text-gray-300 p-6 rounded-lg font-mono text-sm leading-relaxed focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-900/50 resize-none shadow-inner"
                  placeholder="# Enter technical specifications, lyrics, or mix notes..."
                ></textarea>
                <div className="absolute top-0 right-0 p-2 pointer-events-none">
                  <div className="text-[10px] text-red-900/40 font-mono">MARKDOWN SUPPORTED</div>
                </div>
              </div>
            </div>

          </form>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-red-900/30 bg-black/40 flex justify-end gap-4">
          <button 
             type="button"
             onClick={onClose}
             className="px-6 py-3 rounded-lg text-xs font-bold tracking-widest uppercase text-gray-500 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            className="px-8 py-3 rounded-lg bg-red-600 text-white text-xs font-bold tracking-widest uppercase hover:bg-red-500 shadow-[0_0_15px_rgba(220,38,38,0.4)] transition-all hover:scale-105 active:scale-95"
          >
            {editingProject ? 'Save Changes' : 'Initialize Project'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProjectModal;
