import React, { useMemo, useRef, useState, useEffect } from 'react';
import ReactQuill from 'react-quill-new';
import { uploadApi } from '../api';
import { useUi } from '../UiContext';

const Quill = ReactQuill.Quill;

// Custom Video Blot to ensure iframe rendering
const BlockEmbed = Quill.import('blots/block/embed');
class VideoBlot extends BlockEmbed {
  static create(url: string) {
    const node = super.create(url);
    node.setAttribute('src', url);
    node.setAttribute('frameborder', '0');
    node.setAttribute('allowfullscreen', 'true');
    node.setAttribute('class', 'ql-video');
    node.style.width = '100%';
    node.style.aspectRatio = '16/9';
    node.style.borderRadius = '1rem';
    node.style.display = 'block';
    node.style.margin = '1.5rem 0';
    return node;
  }

  static value(node: HTMLElement) {
    return node.getAttribute('src');
  }
}
VideoBlot.blotName = 'video';
VideoBlot.tagName = 'iframe';
Quill.register(VideoBlot, true);

interface RichEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const RichEditor: React.FC<RichEditorProps> = ({ value, onChange, placeholder, className }) => {
  const quillRef = useRef<any>(null);
  const Quill: any = ReactQuill as any;
  const ui = useUi();
  const [editorId] = useState(() => `editor-${Math.random().toString(36).substr(2, 9)}`);

  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const getVimeoId = (url: string) => {
    const match = url.match(/vimeo\.com\/(\d+)/);
    return match ? match[1] : null;
  };

  // Stable modules config without handlers initially
  // We will attach handlers via useEffect to ensure they always have access to the latest 'ui' context
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'video', 'image', 'clean']
    ]
  }), []);

  useEffect(() => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    const toolbar = editor.getModule('toolbar');
    if (!toolbar) return;

    // Custom Image Handler
    toolbar.addHandler('image', () => {
      const input = document.createElement('input');
      input.setAttribute('type', 'file');
      input.setAttribute('accept', 'image/*');
      input.click();
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          const res = await uploadApi.upload(file);
          const uploadedUrl = res.data?.absoluteUrl || res.data?.url;
          if (!uploadedUrl) return;
          const range = editor.getSelection(true);
          editor.insertEmbed(range?.index ?? editor.getLength(), 'image', uploadedUrl, 'user');
        } catch (err) {
          console.error('Inline image upload failed:', err);
        }
      };
    });

    // Custom Video Handler
    toolbar.addHandler('video', async () => {
      const range = editor.getSelection(true);
      const url = await ui.prompt('Enter Video URL (YouTube or Vimeo):');
      
      editor.focus();
      if (range) {
        editor.setSelection(range.index, range.length);
      }

      if (!url) return;

      let embedUrl = url;
      const youtubeId = getYouTubeId(url);
      const vimeoId = getVimeoId(url);

      if (youtubeId) {
        embedUrl = `https://www.youtube.com/embed/${youtubeId}`;
      } else if (vimeoId) {
        embedUrl = `https://player.vimeo.com/video/${vimeoId}`;
      } else if (!url.includes('embed')) {
        await ui.alert('Please provide a valid YouTube or Vimeo link.');
        return;
      }

      const index = range ? range.index : editor.getLength();
      editor.insertEmbed(index, 'video', embedUrl, 'user');
      editor.setSelection(index + 1);
    });

    // Custom Link Handler
    toolbar.addHandler('link', async () => {
      const range = editor.getSelection(true);
      const url = await ui.prompt('Enter Link URL:', 'https://');
      
      editor.focus();
      if (!url) return;

      if (range) {
        if (range.length > 0) {
          editor.setSelection(range.index, range.length);
          editor.format('link', url);
        } else {
          // If no selection, insert the URL as text and link it
          editor.insertText(range.index, url, 'link', url);
          editor.setSelection(range.index + url.length);
        }
      } else {
        const end = editor.getLength();
        editor.insertText(end, url, 'link', url);
        editor.setSelection(end + url.length);
      }
    });

  }, [ui]); // Re-attach handlers if ui context changes

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list',
    'link', 'color', 'background', 'image', 'video'
  ];

  return (
    <div className={`bg-white rounded-2xl overflow-hidden border border-slate-100 backend-rich-editor ${className}`}>
      <Quill 
        key={editorId}
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="h-full font-telugu-heading text-xl md:text-3xl font-light"
      />
    </div>
  );
};

export default RichEditor;
