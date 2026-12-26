'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DndContext,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  Trash2,
  Edit2,
  Link as LinkIcon,
  GripVertical,
  Globe,
  ExternalLink,
  Search,
  Copy,
  Calendar,
  MousePointerClick,
  Sparkles,
  X,
} from 'lucide-react';
import DeleteConfirmationModal from '@/components/ui/DeleteConfirmationModal';
import BrandIcon from '@/components/BrandIcon';
import { Skeleton } from '@/components/ui/Skeleton';
import { FREE_MAX_LINKS, LINK_TYPES, type LinkType } from '@/constants/enums';
import type { LinkItem } from '@/services/linkServices';
import { useAuthStore } from '@/store/useAuthStore';
import { useLinkStore } from '@/store/useLinkStore';

function toLocalDatetimeValue(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function SortableLinkRow({
  link,
  dragDisabled,
  onEdit,
  onDelete,
  onToggle,
  onDuplicate,
}: {
  link: LinkItem;
  dragDisabled: boolean;
  onEdit: (link: LinkItem) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onDuplicate: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: link._id,
    disabled: dragDisabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group bg-surface-1/50 hover:bg-surface-1 border rounded-xl p-3.5 sm:p-4 transition-all duration-200 shadow-sm hover:shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 ${
        isDragging ? 'border-blue-500/50 ring-2 ring-blue-500/30 bg-surface-1 relative z-10' : 'border-border-subtle hover:border-border-subtle'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          disabled={dragDisabled}
          aria-label="Drag to reorder"
          className={`text-slate-500 hover:text-text-muted p-2 -ml-1 rounded-lg shrink-0 touch-none select-none ${
            dragDisabled ? 'opacity-30 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <GripVertical className="w-5 h-5" />
        </button>

        <div className="w-9 h-9 rounded-xl bg-surface-2 border border-border-subtle flex items-center justify-center text-brand-accent shrink-0">
          <BrandIcon url={link.url} type={link.type} iconKey={link.icon} title={link.title} className="w-4 h-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-border-subtle shrink-0">
              {link.type || 'link'}
            </span>
            <h4 className="font-semibold text-white truncate max-w-full min-w-0">{link.title}</h4>
            {!link.isActive && (
              <span className="text-[10px] bg-slate-800 text-text-muted px-2 py-0.5 rounded-full border border-border-subtle shrink-0">
                Inactive
              </span>
            )}
            {(link.scheduledStart || link.scheduledEnd) && (
              <span className="text-[10px] bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/20 inline-flex items-center gap-1 shrink-0">
                <Calendar className="w-3 h-3" />
                Scheduled
              </span>
            )}
            <span className="text-[11px] text-text-muted inline-flex items-center gap-1 shrink-0">
              <MousePointerClick className="w-3 h-3" />
              {link.clickCount ?? 0}
            </span>
          </div>

          {link.url && (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-text-muted hover:text-brand-accent truncate flex items-center gap-1 mt-1 w-full max-w-full sm:max-w-md transition-colors"
            >
              <span className="truncate">{link.url}</span>
              <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0 pt-2.5 border-t border-border-subtle sm:border-t-0 sm:pt-0">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={link.isActive}
            onChange={() => onToggle(link._id)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand"></div>
        </label>

        <button
          type="button"
          onClick={() => onDuplicate(link._id)}
          className="p-2 text-text-muted hover:text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
          title="Duplicate"
        >
          <Copy className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onEdit(link)}
          className="p-2 text-text-muted hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          title="Edit"
        >
          <Edit2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(link._id)}
          className="p-2 text-text-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

const initialForm = {
  title: '',
  type: 'link' as LinkType,
  url: '',
  description: '',
  thumbnail: '',
  scheduledStart: '',
  scheduledEnd: '',
};

type LinkFormState = typeof initialForm;

const LINK_TYPE_LABELS: Record<LinkType, string> = {
  link: 'Standard Link',
  header: 'Section Header',
  social: 'Social Link',
  email: 'Email',
  phone: 'Phone',
  youtube: 'YouTube Embed',
  spotify: 'Spotify Embed',
  whatsapp: 'WhatsApp Chat',
  upi: 'UPI Pay Me',
};

function getTitlePlaceholder(type: LinkType): string {
  switch (type) {
    case 'header':
      return 'e.g. Socials';
    case 'youtube':
      return 'e.g. Watch My Latest Video';
    case 'spotify':
      return 'e.g. My Top Track / Playlist';
    case 'whatsapp':
      return 'e.g. Chat on WhatsApp';
    case 'upi':
      return 'e.g. Support / Pay via UPI';
    default:
      return 'e.g. My Portfolio';
  }
}

function getDestinationMeta(type: LinkType): { label: string; placeholder: string } {
  switch (type) {
    case 'email':
      return { label: 'Email Address', placeholder: 'you@example.com' };
    case 'phone':
      return { label: 'Phone Number', placeholder: '+91 98765 43210' };
    case 'youtube':
      return { label: 'YouTube Video / Shorts URL', placeholder: 'https://www.youtube.com/watch?v=...' };
    case 'spotify':
      return { label: 'Spotify Track / Playlist URL', placeholder: 'https://open.spotify.com/track/...' };
    case 'whatsapp':
      return { label: 'WhatsApp Number or wa.me URL', placeholder: '+91 98765 43210 or https://wa.me/...' };
    case 'upi':
      return { label: 'UPI ID (or upi://pay link)', placeholder: 'yourname@okaxis' };
    default:
      return { label: 'Destination URL', placeholder: 'https://...' };
  }
}

function LinkFormFields({
  form,
  onChange,
}: {
  form: LinkFormState;
  onChange: (next: LinkFormState) => void;
}) {
  const destMeta = getDestinationMeta(form.type);
  const descLabel =
    form.type === 'whatsapp'
      ? 'Pre-filled Chat Message (optional)'
      : form.type === 'upi'
        ? 'Payment Note (optional)'
        : 'Description (optional)';
  const descPlaceholder =
    form.type === 'whatsapp'
      ? 'Hi! I saw your Droplink page...'
      : form.type === 'upi'
        ? 'Coffee / Freelance tip'
        : 'Short subtitle under the link';

  return (
    <>
      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-muted ml-1">Type</label>
          <select
            value={form.type}
            onChange={(e) => onChange({ ...form, type: e.target.value as LinkType })}
            className="w-full px-4 py-3 bg-bg-primary/50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white"
          >
            {LINK_TYPES.map((t) => (
              <option key={t} value={t} className="bg-slate-900">
                {LINK_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-text-muted ml-1">
            {form.type === 'upi' ? 'Payee / Card Title' : 'Title'}
          </label>
          <div className="relative group">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder={getTitlePlaceholder(form.type)}
              value={form.title}
              onChange={(e) => onChange({ ...form, title: e.target.value })}
              className="w-full pl-10 pr-4 py-3 bg-bg-primary/50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white placeholder-slate-600"
            />
          </div>
        </div>

        {form.type !== 'header' && (
          <div className="space-y-2">
            <label className="text-xs font-medium text-text-muted ml-1">{destMeta.label}</label>
            <div className="relative group">
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder={destMeta.placeholder}
                value={form.url}
                onChange={(e) => onChange({ ...form, url: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-bg-primary/50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white placeholder-slate-600"
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-muted ml-1">{descLabel}</label>
          <input
            type="text"
            placeholder={descPlaceholder}
            value={form.description}
            onChange={(e) => onChange({ ...form, description: e.target.value })}
            className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white placeholder-slate-600 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-text-muted ml-1">Thumbnail URL (optional)</label>
          <input
            type="url"
            placeholder="https://..."
            value={form.thumbnail}
            onChange={(e) => onChange({ ...form, thumbnail: e.target.value })}
            className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white placeholder-slate-600 text-sm"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-muted ml-1">Schedule Start (optional)</label>
          <input
            type="datetime-local"
            value={form.scheduledStart}
            onChange={(e) => onChange({ ...form, scheduledStart: e.target.value })}
            className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-text-muted ml-1">Schedule End (optional)</label>
          <input
            type="datetime-local"
            value={form.scheduledEnd}
            onChange={(e) => onChange({ ...form, scheduledEnd: e.target.value })}
            className="w-full px-4 py-2.5 bg-bg-primary/50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-blue-500/50 outline-none text-white text-sm"
          />
        </div>
      </div>
    </>
  );
}

function toLinkPayload(f: LinkFormState) {
  return {
    title: f.title.trim(),
    type: f.type,
    url: f.type === 'header' ? '' : f.url.trim(),
    description: f.description.trim() || undefined,
    thumbnail: f.thumbnail.trim() || '',
    scheduledStart: f.scheduledStart ? new Date(f.scheduledStart).toISOString() : null,
    scheduledEnd: f.scheduledEnd ? new Date(f.scheduledEnd).toISOString() : null,
  };
}

export default function LinksPage() {
  const [form, setForm] = useState(initialForm);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingLink, setEditingLink] = useState<LinkItem | null>(null);
  const [editForm, setEditForm] = useState<LinkFormState>(initialForm);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; linkId: string | null }>({
    isOpen: false,
    linkId: null,
  });

  const {
    isLoading,
    fetchLinks,
    links,
    addLink,
    updateLink,
    deleteLink,
    toggleLink,
    duplicateLink,
    reorderLinks,
  } = useLinkStore();

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleAdd = async () => {
    if (!form.title.trim()) return;
    if (form.type !== 'header' && !form.url.trim()) return;
    const ok = await addLink({ ...toLinkPayload(form), isActive: true });
    if (ok) {
      setForm(initialForm);
    }
  };

  const handleEdit = (link: LinkItem) => {
    setEditingLink(link);
    setEditForm({
      title: link.title,
      type: link.type || 'link',
      url: link.url || '',
      description: link.description || '',
      thumbnail: link.thumbnail || '',
      scheduledStart: toLocalDatetimeValue(link.scheduledStart),
      scheduledEnd: toLocalDatetimeValue(link.scheduledEnd),
    });
  };

  const handleSaveEdit = async () => {
    if (!editingLink || !editForm.title.trim()) return;
    if (editForm.type !== 'header' && !editForm.url.trim()) return;
    const ok = await updateLink({ ...editingLink, ...toLinkPayload(editForm) });
    if (ok) {
      setEditingLink(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteModal.linkId) {
      await deleteLink(deleteModal.linkId);
      if (editingLink?._id === deleteModal.linkId) {
        setEditingLink(null);
      }
      setDeleteModal({ isOpen: false, linkId: null });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex((l) => l._id === active.id);
    const newIndex = links.findIndex((l) => l._id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(links, oldIndex, newIndex);
    reorderLinks(reordered);
  };

  const { user } = useAuthStore();
  const maxLinks = user?.limits?.maxLinks ?? FREE_MAX_LINKS;
  const isAtLinkLimit = maxLinks !== -1 && links.length >= maxLinks;

  const isFiltering = searchQuery.trim().length > 0;
  const filteredLinks = links.filter(
    (link) =>
      link.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (link.url || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Plan Usage Meter */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-slate-300 font-medium">
              {maxLinks === -1
                ? `${links.length} links used (Unlimited on ${user?.plan || 'pro'})`
                : `${links.length} of ${maxLinks} links used (${user?.plan || 'free'} plan)`}
            </span>
            {isAtLinkLimit && (
              <span className="text-xs font-semibold text-amber-400">Limit reached</span>
            )}
          </div>
          {maxLinks !== -1 && (
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${isAtLinkLimit ? 'bg-amber-400' : 'bg-blue-500'}`}
                style={{ width: `${Math.min(100, Math.round((links.length / Math.max(maxLinks, 1)) * 100))}%` }}
              />
            </div>
          )}
        </div>
        {(isAtLinkLimit || user?.plan === 'free' || Boolean(user?.planExpiresAt)) && (
          <Link
            href="/pricing"
            className="flex items-center justify-center gap-2 text-xs font-semibold text-white bg-brand hover:bg-brand-hover px-4 py-2 rounded-lg shrink-0 transition"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            <span>Upgrade Now</span>
          </Link>
        )}
      </div>

      {/* Add Link Card */}
      <div className="bg-surface-1/50 backdrop-blur-sm rounded-xl border border-border-subtle p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-blue-500/10">
            <Plus className="w-5 h-5 text-brand-accent" />
          </div>
          <h3 className="text-lg font-semibold text-white">Add New Link</h3>
        </div>

        <LinkFormFields form={form} onChange={setForm} />

        <div className="flex justify-end mt-5">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!form.title.trim() || (form.type !== 'header' && !form.url.trim()) || isLoading}
            className="flex items-center gap-2 cursor-pointer px-6 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-all shadow-lg font-medium bg-brand hover:bg-brand-hover shadow-blue-900/20"
          >
            <Plus className="w-4 h-4" />
            <span>Add Link</span>
          </button>
        </div>
      </div>

      {/* Links List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span>Your Links</span>
            <span className="text-xs bg-slate-800 text-text-muted px-2.5 py-0.5 rounded-full border border-border-subtle">
              {links.length}
            </span>
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search links..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface-1/50 border border-border-subtle rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>

        {isLoading && links.length === 0 ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredLinks.length === 0 ? (
          <div className="text-center py-12 bg-surface-1/30 rounded-xl border border-border-subtle border-dashed">
            <div className="w-12 h-12 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-3">
              <LinkIcon className="w-6 h-6 text-slate-500" />
            </div>
            <p className="text-text-muted font-medium">No links found</p>
            <p className="text-slate-600 text-sm mt-1">
              {searchQuery ? 'Try a different search term' : 'Add your first link above to get started'}
            </p>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={filteredLinks.map((l) => l._id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {filteredLinks.map((link) => (
                  <SortableLinkRow
                    key={link._id}
                    link={link}
                    dragDisabled={isFiltering}
                    onEdit={handleEdit}
                    onDelete={(id) => setDeleteModal({ isOpen: true, linkId: id })}
                    onToggle={toggleLink}
                    onDuplicate={duplicateLink}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Edit Link Popup Modal */}
      {editingLink && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isLoading && setEditingLink(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-surface-1 border border-border-subtle p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <Edit2 className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Edit Link</h3>
                  <p className="text-xs text-text-muted">Update link details and schedule</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingLink(null)}
                disabled={isLoading}
                className="p-1.5 rounded-lg text-text-muted hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <LinkFormFields form={editForm} onChange={setEditForm} />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingLink(null)}
                disabled={isLoading}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-slate-200 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={
                  !editForm.title.trim() ||
                  (editForm.type !== 'header' && !editForm.url.trim()) ||
                  isLoading
                }
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-sm font-semibold text-white transition disabled:opacity-50"
              >
                <Edit2 className="w-4 h-4" />
                <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, linkId: null })}
        onConfirm={handleConfirmDelete}
        title="Delete Link"
        message="Are you sure you want to delete this link? This action cannot be undone."
      />
    </div>
  );
}
