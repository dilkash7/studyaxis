export type FeeTemplate = {
  id: string;
  name: string;
  description: string;
  builtIn: boolean;
  enabled: boolean;
  isDefault: boolean;
  background: string;
  accent: string;
  navy: string;
  layout?: 'modern' | 'minimal' | 'classic' | 'corporate';
};

export const DEFAULT_FEE_TEMPLATES: FeeTemplate[] = [
  { id: 'modern-wave', name: 'Modern Wave', description: 'Navy and blue wave panels with gold fee highlights.', builtIn: true, enabled: true, isDefault: true, background: '#F7FAFF', accent: '#F4B51E', navy: '#10294F', layout: 'modern' },
  { id: 'clean-minimal', name: 'Clean Minimal', description: 'White canvas with quiet borders.', builtIn: true, enabled: true, isDefault: false, background: '#FFFFFF', accent: '#CBD5E1', navy: '#24344D', layout: 'minimal' },
  { id: 'elegant-classic', name: 'Elegant Classic', description: 'Formal academic framing.', builtIn: true, enabled: true, isDefault: false, background: '#FFFDF7', accent: '#B58A3A', navy: '#3C2D1D', layout: 'classic' },
  { id: 'corporate-bold', name: 'Corporate Bold', description: 'High-contrast navy presentation.', builtIn: true, enabled: true, isDefault: false, background: '#10294F', accent: '#F4C044', navy: '#FFFFFF', layout: 'corporate' },
];

export function getDefaultFeeTemplates() { return DEFAULT_FEE_TEMPLATES.map(template => ({ ...template })); }
