import Header from './components/Header'
import Hero from './components/Hero'
import Categories from './components/Categories'
import SettingsPanel from './components/SettingsPanel'
import LearningHub from './components/LearningHub'
import GuideMarkdown from './components/GuideMarkdown'
import { learningGuides } from './data/learningGuides'
import { ArrowUpRight, BookOpen, Bookmark, BrainCircuit, Code2, Cpu, Database, FileText, Layers3, Network, Search, ShieldCheck, Sparkles, Terminal, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from './lib/supabase'

const RichMarkdownEditor = lazy(() => import('./components/RichMarkdownEditor'))

const categories = [
  { name: 'Redes y conectividad', icon: Network, tone: 'blue' },
  { name: 'Ciberseguridad', icon: ShieldCheck, tone: 'violet' },
  { name: 'Programación', icon: Code2, tone: 'cyan' },
  { name: 'Inteligencia artificial', icon: BrainCircuit, tone: 'pink' },
  { name: 'Sistemas operativos', icon: Terminal, tone: 'green' },
  { name: 'Bases de datos', icon: Database, tone: 'orange' },
  { name: 'Cloud y DevOps', icon: Layers3, tone: 'blue' },
  { name: 'Hardware y electrónica', icon: Cpu, tone: 'green' },
  { name: 'Soporte técnico', icon: FileText, tone: 'violet' },
  { name: 'Certificaciones y formación', icon: Sparkles, tone: 'pink' },
]

const filters = ['Todo', ...categories.map(c => c.name)]

const categoryVisuals: Record<string, string> = {
  'Redes y conectividad': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=85',
  'Ciberseguridad': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=85',
  'Programación': 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1000&q=85',
  'Inteligencia artificial': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1000&q=85',
  'Sistemas operativos': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85',
  'Bases de datos': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85',
  'Cloud y DevOps': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=85',
  'Hardware y electrónica': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85',
  'Soporte técnico': 'https://images.unsplash.com/photo-1662638600476-d563fffbb072?auto=format&fit=crop&w=1000&q=85',
  'Certificaciones y formación': 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=85',
}

// Only published articles have an id usable by Supabase comments and bookmarks.
const bundledGuides = learningGuides.map(guide => ({ ...guide, id: undefined }))

function searchable(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function renderArticleBody(source: string) {
  return source.split('\n').map((raw, index) => {
    const line = raw.trim()
    if (!line) return null
    const video = line.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
    if (video) return <div className="article-video" key={index}><iframe src={'https://www.youtube-nocookie.com/embed/' + video[1]} title="Video de YouTube" loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
    const image = line.match(/^!\[([^\]]*)\]\((https?:\/\/[^)]+)\)$/)
    if (image) return <figure key={index}><img className="article-inline-image" src={image[2]} alt={image[1]} loading="lazy" /></figure>
    if (line.startsWith('### ')) return <h3 key={index}>{line.slice(4)}</h3>
    if (line.startsWith('## ')) return <h2 key={index}>{line.slice(3)}</h2>
    if (line.startsWith('# ')) return <h1 key={index}>{line.slice(2)}</h1>
    if (/^[-*] /.test(line)) return <p key={index}>• {line.slice(2)}</p>
    if (line.startsWith('> ')) return <blockquote key={index}>{line.slice(2)}</blockquote>
    return <p key={index}>{line}</p>
  })
}

export default function App() {
  const [query, setQuery] = useState('')
  const [liveResources, setLiveResources] = useState<any[]>([])
  const [loadingResources, setLoadingResources] = useState(true)
  const [resourceLoadError, setResourceLoadError] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authName, setAuthName] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [panoramaMode, setPanoramaMode] = useState<'panorama' | 'network'>('panorama')
  const [selectedResource, setSelectedResource] = useState<any | null>(null)
  const [publishOpen, setPublishOpen] = useState(false)
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null)
  const [editingAttachmentBlock, setEditingAttachmentBlock] = useState('')
  const [publishTitle, setPublishTitle] = useState('')
  const [publishCategory, setPublishCategory] = useState(categories[0].name)
  const [publishType, setPublishType] = useState('guide')
  const [publishLevel, setPublishLevel] = useState('beginner')
  const [publishExcerpt, setPublishExcerpt] = useState('')
  const [publishBody, setPublishBody] = useState('')
  const [editorView, setEditorView] = useState<'write' | 'preview'>('write')
  const [publishMessage, setPublishMessage] = useState('')
  const [publishBusy, setPublishBusy] = useState(false)
  const [publishFiles, setPublishFiles] = useState<File[]>([])
  const [readerAttachments, setReaderAttachments] = useState<Array<{ name: string; type: string; url: string }>>([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminOpen, setAdminOpen] = useState(false)
  const [pendingArticles, setPendingArticles] = useState<any[]>([])
  const [adminMessage, setAdminMessage] = useState('')
  const [myPostsOpen, setMyPostsOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [myArticles, setMyArticles] = useState<any[]>([])
  const [myPostsMessage, setMyPostsMessage] = useState('')
  const [readerComments, setReaderComments] = useState<any[]>([])
  const [commentDraft, setCommentDraft] = useState('')
  const [commentBusy, setCommentBusy] = useState(false)
  const [commentMessage, setCommentMessage] = useState('')

  useEffect(() => {
    if (!supabase) return
    let mounted = true
    void supabase.auth.getSession().then(({ data }) => { if (mounted) setSession(data.session) })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => { mounted = false; subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!supabase || !session?.user.id) { setSavedIds([]); return }
    let mounted = true
    void supabase.from('bookmarks').select('article_id').eq('user_id', session.user.id).then(({ data }) => {
      if (mounted) setSavedIds((data ?? []).map((row: { article_id: string }) => row.article_id))
    })
    return () => { mounted = false }
  }, [session?.user.id])

  async function submitAuth() {
    if (!supabase) { setAuthMessage('El servicio de autenticación no está configurado.'); return }
    setAuthBusy(true)
    setAuthMessage('')
    try {
      const result = authMode === 'signup'
        ? await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword, options: { data: { display_name: authName.trim() } } })
        : await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword })
      if (result.error) { setAuthMessage(result.error.message); return }
      if (authMode === 'signup') {
        setAuthMessage(result.data.session
          ? 'Tu cuenta está lista. Ya puedes participar en BRIFAN TECH.'
          : 'Cuenta creada. Revisa tu correo para confirmar el registro.')
      } else {
        setAuthOpen(false)
        setAuthPassword('')
      }
    } catch {
      setAuthMessage('No fue posible conectar con el servicio. Comprueba tu conexión e inténtalo de nuevo.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function toggleBookmark(articleId?: string) {
    if (!articleId || !supabase) return
    if (!session) { setAuthMode('signin'); setAuthOpen(true); setAuthMessage('Inicia sesión para guardar publicaciones.'); return }
    const isSaved = savedIds.includes(articleId)
    const result = isSaved
      ? await supabase.from('bookmarks').delete().eq('user_id', session.user.id).eq('article_id', articleId)
      : await supabase.from('bookmarks').insert({ user_id: session.user.id, article_id: articleId })
    if (result.error) { setAuthMessage('No se pudo actualizar el guardado. Inténtalo de nuevo.'); return }
    setSavedIds(current => isSaved ? current.filter(id => id !== articleId) : [...current, articleId])
  }


  useEffect(() => {
    let active = true
    async function loadComments() {
      setReaderComments([])
      setCommentMessage('')
      if (!supabase || !selectedResource?.id) return
      const { data, error } = await supabase
        .from('comments')
        .select('id,body,created_at,author_id,profiles(display_name,username)')
        .eq('article_id', selectedResource.id)
        .eq('is_hidden', false)
        .order('created_at', { ascending: true })
        .limit(100)
      if (!active) return
      if (error) setCommentMessage('No fue posible cargar los comentarios.')
      else setReaderComments(data ?? [])
    }
    void loadComments()
    return () => { active = false }
  }, [selectedResource?.id])

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !session || !selectedResource?.id) {
      setAuthMode('signin')
      setAuthOpen(true)
      setAuthMessage('Inicia sesión para participar en la conversación.')
      return
    }
    const body = commentDraft.trim()
    if (!body || body.length > 3000) return
    setCommentBusy(true)
    setCommentMessage('')
    const { error } = await supabase.from('comments').insert({
      article_id: selectedResource.id,
      author_id: session.user.id,
      body,
    })
    if (error) setCommentMessage('No se pudo publicar el comentario. Comprueba tu sesión e inténtalo de nuevo.')
    else {
      setCommentDraft('')
      const { data } = await supabase
        .from('comments')
        .select('id,body,created_at,author_id,profiles(display_name,username)')
        .eq('article_id', selectedResource.id)
        .eq('is_hidden', false)
        .order('created_at', { ascending: true })
        .limit(100)
      setReaderComments(data ?? [])
      setCommentMessage('Comentario publicado.')
    }
    setCommentBusy(false)
  }

  useEffect(() => {
    let active = true
    async function loadReaderAttachments() {
      setReaderAttachments([])
      if (!selectedResource?.attachments?.length || !supabase) return
      const signed = await Promise.all(selectedResource.attachments.map(async (file: { path: string; name: string; type: string }) => {
        const { data } = await supabase!.storage.from('brifan-articles').createSignedUrl(file.path, 3600)
        return data?.signedUrl ? { name: file.name, type: file.type, url: data.signedUrl } : null
      }))
      if (active) setReaderAttachments(signed.filter(Boolean) as Array<{ name: string; type: string; url: string }>)
    }
    void loadReaderAttachments()
    return () => { active = false }
  }, [selectedResource])

  useEffect(() => {
    let active = true
    async function loadAdminAccess() {
      setIsAdmin(false)
      if (!supabase || !session?.user.id) return
      const { data } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
      if (active) setIsAdmin(data?.role === 'admin')
    }
    void loadAdminAccess()
    return () => { active = false }
  }, [session?.user.id])

  async function loadMyArticles() {
    if (!supabase || !session?.user.id) return
    setMyPostsMessage('')
    const { data, error } = await supabase.from('articles')
      .select('id,author_id,title,excerpt,body_md,status,content_type,difficulty,created_at,updated_at,categories(name)')
      .eq('author_id', session.user.id).order('updated_at', { ascending: false }).limit(100)
    if (error) { setMyPostsMessage('No se pudieron cargar tus publicaciones.'); return }
    setMyArticles(data ?? [])
  }

  function editMyArticle(article: any) {
    if (!session || article.author_id !== session.user.id || !['draft', 'pending'].includes(article.status)) return
    const rawBody = String(article.body_md ?? '')
    const attachmentMatch = rawBody.match(/<!--BRIFAN_ATTACHMENTS:(.*?)-->/s)
    const cleanBody = attachmentMatch ? rawBody.slice(0, attachmentMatch.index).trim() : rawBody.trim()
    setEditingAttachmentBlock(attachmentMatch?.[0] ? `\n\n${attachmentMatch[0]}` : '')
    setEditingArticleId(article.id)
    setPublishTitle(article.title ?? '')
    setPublishExcerpt(article.excerpt ?? '')
    setPublishBody(cleanBody)
    setPublishCategory(article.categories?.name ?? categories[0].name)
    setPublishType(article.content_type ?? 'guide')
    setPublishLevel(article.difficulty ?? 'beginner')
    setPublishFiles([])
    setPublishMessage('Al guardar, la publicación volverá a revisión.')
    setMyPostsOpen(false)
    setPublishOpen(true)
  }

  async function deleteMyArticle(article: any) {
    if (!supabase || !session?.user.id || article.author_id !== session.user.id) return
    const match = String(article.body_md ?? '').match(/<!--BRIFAN_ATTACHMENTS:(.*?)-->/s)
    let files: Array<{path:string}> = []
    try { if (match) files = JSON.parse(match[1]) } catch { files = [] }
    if (files.length) {
      const { error: storageError } = await supabase.storage.from('brifan-articles').remove(files.map(file => file.path))
      if (storageError) { setMyPostsMessage('No se pudieron eliminar los archivos adjuntos; la publicación se conservó.'); return }
    }
    const { error } = await supabase.from('articles').delete().eq('id', article.id).eq('author_id', session.user.id)
    if (error) { setMyPostsMessage('No se pudo eliminar. Inténtalo de nuevo.'); return }
    setMyArticles(items => items.filter(item => item.id !== article.id))
    setMyPostsMessage('Publicación eliminada correctamente.')
  }

  async function loadPendingArticles() {
    if (!supabase || !isAdmin) return
    const { data, error } = await supabase.from('articles').select('id,title,excerpt,created_at,author_id,categories(name)').eq('status','pending').order('created_at',{ascending:true})
    if (error) { setAdminMessage(error.message); return }
    setPendingArticles(data ?? [])
    setAdminMessage('')
  }

  async function moderateArticle(articleId: string, status: 'published' | 'rejected') {
    if (!supabase || !isAdmin) return
    const { error } = await supabase.from('articles').update({ status, ...(status === 'published' ? { published_at: new Date().toISOString() } : {}) }).eq('id', articleId)
    if (error) { setAdminMessage(error.message); return }
    setAdminMessage(status === 'published' ? 'Publicación aprobada.' : 'Publicación rechazada.')
    await loadPendingArticles()
    if (status === 'published') {
      const { data } = await supabase.from('articles').select('id,title,excerpt,body_md,content_type,difficulty,reading_minutes,categories(name)').eq('status','published').order('published_at',{ascending:false}).limit(18)
      if (data) setLiveResources(data.map((item:any)=>({id:item.id,excerpt:item.excerpt,body:item.body_md,type:String(item.content_type ?? 'article').toUpperCase(),title:item.title,category:item.categories?.name ?? 'Tecnología',level:item.difficulty==='beginner'?'Principiante':item.difficulty==='advanced'?'Avanzado':item.difficulty==='all'?'Todos':'Intermedio',time:(item.reading_minutes ?? 1)+' min',icon:BookOpen,color:'blue'})))
    }
  }

  async function submitArticle(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !session) {
      setPublishOpen(false)
      setAuthMode('signin')
      setAuthOpen(true)
      setAuthMessage('Inicia sesión para publicar contenido en BRIFAN TECH.')
      return
    }
    setPublishBusy(true)
    setPublishMessage('')
    try {
      const { data: category, error: categoryError } = await supabase.from('categories').select('id').eq('name', publishCategory).eq('is_active', true).single()
      if (categoryError || !category) throw new Error('No se encontró la categoría seleccionada.')
      if (editingArticleId) {
        const attachmentMatch = editingAttachmentBlock.match(/<!--BRIFAN_ATTACHMENTS:(.*?)-->/s)
        let existingAttachments: Array<{ path: string; name: string; type: string }> = []
        try { if (attachmentMatch) existingAttachments = JSON.parse(attachmentMatch[1]) } catch { existingAttachments = [] }
        if (existingAttachments.length + publishFiles.length > 8) {
          throw new Error('Cada publicación admite un máximo de 8 archivos adjuntos.')
        }
        const uploaded: Array<{ path: string; name: string; type: string }> = []
        try {
          for (const file of publishFiles) {
            if (file.size > 50 * 1024 * 1024) throw new Error('El archivo "' + file.name + '" supera el límite de 50 MB.')
            const safeName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-100)
            const storagePath = session.user.id + '/' + editingArticleId + '/' + crypto.randomUUID() + '-' + safeName
            const { error: uploadError } = await supabase.storage.from('brifan-articles').upload(storagePath, file, { contentType: file.type, upsert: false })
            if (uploadError) throw uploadError
            uploaded.push({ path: storagePath, name: file.name, type: file.type })
          }
          const allAttachments = [...existingAttachments, ...uploaded]
          const attachmentBlock = allAttachments.length
            ? '\n\n<!--BRIFAN_ATTACHMENTS:' + JSON.stringify(allAttachments) + '-->'
            : ''
          const { error } = await supabase.from('articles').update({
            category_id: category.id,
            title: publishTitle.trim(),
            excerpt: publishExcerpt.trim(),
            body_md: publishBody.trim() + attachmentBlock,
            content_type: publishType,
            difficulty: publishLevel,
            status: 'pending',
            reading_minutes: Math.max(1, Math.ceil(publishBody.trim().split(/\s+/).length / 180)),
          }).eq('id', editingArticleId).eq('author_id', session.user.id)
          if (error) throw error
        } catch (editFailure) {
          if (uploaded.length) await supabase.storage.from('brifan-articles').remove(uploaded.map(file => file.path))
          throw editFailure
        }
        setPublishMessage('Cambios guardados. La publicación volvió a revisión antes de mostrarse públicamente.')
        setEditingArticleId(null)
        setEditingAttachmentBlock('')
        setPublishTitle(''); setPublishExcerpt(''); setPublishBody(''); setPublishFiles([])
        await loadMyArticles()
        return
      }
      const slugBase = publishTitle.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 140)
      const slug = `${slugBase}-${Date.now().toString(36)}`
      const result = await supabase.from('articles').insert({
        author_id: session.user.id,
        category_id: category.id,
        title: publishTitle.trim(),
        slug,
        excerpt: publishExcerpt.trim(),
        body_md: publishBody.trim(),
        content_type: publishType,
        difficulty: publishLevel,
        status: 'pending',
        reading_minutes: Math.max(1, Math.ceil(publishBody.trim().split(/\s+/).length / 180)),
      }).select('id').single()
      if (result.error || !result.data) throw result.error ?? new Error('No se pudo crear la publicación.')
      const uploaded: Array<{ path: string; name: string; type: string }> = []
      try {
        for (const file of publishFiles) {
          if (file.size > 50 * 1024 * 1024) throw new Error(`El archivo "${file.name}" supera el límite de 50 MB.`)
          const safeName = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-100)
          const path = `${session.user.id}/${result.data.id}/${crypto.randomUUID()}-${safeName}`
          const { error: uploadError } = await supabase.storage.from('brifan-articles').upload(path, file, { contentType: file.type, upsert: false })
          if (uploadError) throw uploadError
          uploaded.push({ path, name: file.name, type: file.type })
        }
        if (uploaded.length) {
          const attachmentBlock = `\n\n<!--BRIFAN_ATTACHMENTS:${JSON.stringify(uploaded)}-->`
          const { error: updateError } = await supabase.from('articles').update({ body_md: publishBody.trim() + attachmentBlock }).eq('id', result.data.id)
          if (updateError) throw updateError
        }
      } catch (uploadFailure) {
        if (uploaded.length) await supabase.storage.from('brifan-articles').remove(uploaded.map(file => file.path))
        await supabase.from('articles').delete().eq('id', result.data.id).eq('author_id', session.user.id)
        throw uploadFailure
      }
      setPublishMessage('¡Enviado! Tu publicación y sus archivos quedaron pendientes de revisión. Aparecerán en la biblioteca cuando se aprueben.')
      setPublishTitle('')
      setPublishExcerpt('')
      setPublishBody('')
      setPublishFiles([])
    } catch (error: any) {
      setPublishMessage(error?.message || 'No se pudo enviar la publicación. Inténtalo de nuevo.')
    } finally {
      setPublishBusy(false)
    }
  }

  useEffect(() => {
    let active = true
    async function loadResources() {
      if (!supabase) { setLoadingResources(false); return }
      setLoadingResources(true)
      setResourceLoadError(false)
      try {
        const { data, error } = await supabase.from('articles').select('id,title,excerpt,body_md,content_type,difficulty,reading_minutes,categories(name)').eq('status', 'published').order('published_at', { ascending: false }).limit(18)
        if (!active) return
        if (error) {
          setResourceLoadError(true)
          setLiveResources([])
          return
        }
        setLiveResources((data ?? []).map((item: any) => {
          const rawBody = item.body_md ?? ''
          const attachmentMatch = rawBody.match(/<!--BRIFAN_ATTACHMENTS:(.*?)-->/s)
          let attachments: Array<{ path: string; name: string; type: string }> = []
          try { if (attachmentMatch) attachments = JSON.parse(attachmentMatch[1]) } catch { attachments = [] }
          const cleanBody = attachmentMatch ? rawBody.slice(0, attachmentMatch.index).trim() : rawBody.trim()
          return { id: item.id, excerpt: item.excerpt, body: cleanBody, attachments, type: String(item.content_type ?? 'article').toUpperCase(), title: item.title, category: item.categories?.name ?? 'Tecnología', level: item.difficulty === 'beginner' ? 'Principiante' : item.difficulty === 'advanced' ? 'Avanzado' : item.difficulty === 'all' ? 'Todos' : 'Intermedio', time: (item.reading_minutes ?? 1) + ' min', icon: BookOpen, color: 'blue' }
        }))
      } catch {
        if (active) { setResourceLoadError(true); setLiveResources([]) }
      } finally {
        if (active) setLoadingResources(false)
      }
    }
    void loadResources()
    return () => { active = false }
  }, [])
  const resources = liveResources.length ? liveResources : bundledGuides
  const [active, setActive] = useState('Todo')

  function showCategory(name: string) {
    setActive(name)
    setQuery('')
  }

  // Keep keyboard focus inside the topmost reader or account dialog.
  useEffect(() => {
    const dialog = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).at(-1)
    if (!dialog) return
    const previous = document.activeElement as HTMLElement | null
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dialog.querySelector<HTMLButtonElement>('.modal-close')?.click()
      if (event.key !== 'Tab') return
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button:enabled, a[href], input:enabled, textarea:enabled, select:enabled, [contenteditable="true"]'
      )).filter(item => item.getClientRects().length)
      const first = focusable[0], last = focusable.at(-1)
      if (first && last && document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault()
        if (event.shiftKey) last.focus()
        else first.focus()
      }
    }
    dialog.querySelector<HTMLElement>('input, .modal-close')?.focus({preventScroll: true})
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      previous?.focus({preventScroll: true})
    }
  }, [authOpen, selectedResource, publishOpen, myPostsOpen, adminOpen])

  const filtered = useMemo(() => {
    const term = searchable(query.trim())
    return resources.filter(r => (active === 'Todo' || r.category === active) &&
      searchable([r.title, r.category, r.type, r.excerpt].join(' ')).includes(term))
  }, [resources, active, query])

  return <div className="brifan-site">
    <Header
      session={session}
      isAdmin={isAdmin}
      onPublish={() => { setPublishMessage(''); setPublishOpen(true) }}
      onMyPosts={() => { setMyPostsOpen(true); void loadMyArticles() }}
      onAdmin={() => { setAdminOpen(true); setAdminMessage(''); void loadPendingArticles() }}
      onSettings={() => setSettingsOpen(true)}
      onSignIn={() => { setAuthMode('signin'); setAuthOpen(true); setAuthMessage('') }}
      onSignUp={() => { setAuthMode('signup'); setAuthOpen(true); setAuthMessage('') }}
      onSignOut={() => { void supabase?.auth.signOut() }}
    />
    <main>
      <Hero />
      <div className="scroll-light" aria-hidden="true"/>
      <Categories categories={categories} onSelect={showCategory} />
      <section id="explorar" className="library" aria-labelledby="library-title">
        <div className="wrap">
          <div className="section-heading">
            <div>
              <span className="section-kicker">BIBLIOTECA</span>
              <h2 id="library-title">Guías y <span className="gradient-text">recursos.</span></h2>
            </div>
            <label className="search-box">
              <Search size={18}/>
              <input id="library-search" type="search" aria-label="Buscar contenido" value={query}
                onChange={event => setQuery(event.target.value)} placeholder="Buscar contenido…"/>
            </label>
          </div>
          <select className="mobile-filter" aria-label="Filtrar por categoría" value={active}
            onChange={event => setActive(event.target.value)}>
            {filters.map(name => <option key={name} value={name}>{name === 'Todo' ? 'Todas las categorías' : name}</option>)}
          </select>
          <div className="filters" role="group" aria-label="Filtrar por categoría">
            {filters.map(item => (
              <button key={item} aria-pressed={active === item} onClick={() => setActive(item)}
                className={'filter-pill ' + (active === item ? 'selected' : '')}>{item}</button>
            ))}
          </div>
          {isSupabaseConfigured && !liveResources.length && (
            <p className="mb-5 text-sm text-slate-300" role="status">
              {loadingResources ? 'Cargando publicaciones de la comunidad…'
                : resourceLoadError ? 'No pudimos cargar las publicaciones de la comunidad. Puedes leer las guías incluidas en BRIFAN TECH.'
                : 'Guías de BRIFAN TECH. Todavía no hay publicaciones de la comunidad.'}
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(resource => {
              const { id, type, title, category, level, time, color, excerpt } = resource
              return <article key={id ?? title} className="resource-card">
                <div className={'resource-art ' + color}>
                  <img className="resource-photo" src={categoryVisuals[category] ?? categoryVisuals['Programación']}
                    alt="" loading="lazy" decoding="async" onError={e => { e.currentTarget.style.display = 'none' }}/>
                  <span className="resource-type">{type}</span>
                </div>
                <div className="resource-copy">
                  <span className="text-xs font-semibold text-cyan-300">{category}</span>
                  <h3 className="mt-3 font-bold">{title}</h3>
                  <p>{excerpt ?? 'Abre este recurso para consultar su contenido.'}</p>
                  <div className="resource-tools">
                    <span>{level} · {time}</span>
                    <button onClick={() => setSelectedResource(resource)}>Leer guía <ArrowUpRight size={15}/></button>
                    {isSupabaseConfigured && id && <button aria-label={savedIds.includes(id) ? 'Quitar de guardados' : 'Guardar recurso'}
                      aria-pressed={Boolean(id && savedIds.includes(id))} onClick={() => void toggleBookmark(id)} disabled={!id}>
                      <Bookmark size={17} fill={id && savedIds.includes(id) ? 'currentColor' : 'none'}/>
                    </button>}
                  </div>
                </div>
              </article>
            })}
            {!loadingResources && !filtered.length &&
              <div className="library-status" role="status">
                No encontramos contenido con esos filtros. <button onClick={() => showCategory('Todo')}>Limpiar filtros</button>
              </div>}
          </div>
          {!isSupabaseConfigured && <p className="mt-5 text-sm text-slate-400">Vista previa con guías locales. Las cuentas y publicaciones requieren conexión a Supabase.</p>}
        </div>
      </section>
      <LearningHub />
      <section id="panorama" className="panorama-section wrap">
        <div className="panorama-heading"><div><span className="section-kicker">MAPA INTERACTIVO</span><h2>Explora la tecnología <span className="gradient-text">en otra dimensión.</span></h2><p>Un recorrido visual por las áreas que mueven el universo digital. Cambia la vista y descubre cada zona.</p></div><div className="panorama-switch" role="group" aria-label="Cambiar visualización"><button aria-pressed={panoramaMode === 'panorama'} className={panoramaMode === 'panorama' ? 'chosen' : ''} onClick={() => setPanoramaMode('panorama')}>Panorama 3D</button><button aria-pressed={panoramaMode === 'network'} className={panoramaMode === 'network' ? 'chosen' : ''} onClick={() => setPanoramaMode('network')}>Red conectada</button></div></div>
        <div className={'panorama-stage '+(panoramaMode === 'network' ? 'network-mode' : '')}>
          <div className="panorama-sky"/><div className="panorama-horizon"/>
          <div className="panorama-world" role="img" aria-label="Escena tecnológica tridimensional decorativa con nodos, plataformas y conexiones">
            <div className="world-ring ring-one"/><div className="world-ring ring-two"/><div className="world-ring ring-three"/>
            <div className="world-platform platform-back"/><div className="world-platform platform-mid"/><div className="world-platform platform-front"/>
            <div className="world-tower tower-one"><i/><i/><i/><span>AI / CORE</span></div>
            <div className="world-tower tower-two"><i/><i/><i/><span>DATA</span></div>
            <div className="world-tower tower-three"><i/><i/><i/><span>CYBER</span></div>
            <div className="world-cube cube-one"><b/></div><div className="world-cube cube-two"><b/></div><div className="world-cube cube-three"><b/></div>
            <div className="world-beam beam-one"/><div className="world-beam beam-two"/><div className="world-beam beam-three"/>
            <div className="world-node node-one"/><div className="world-node node-two"/><div className="world-node node-three"/><div className="world-node node-four"/>
            <div className="world-center"><div className="center-orbit"/><Layers3 size={42}/><b>BRIFAN</b><small>TECNOLOGÍA</small></div>
          </div>
          <div className="panorama-label label-top"><span className="live-indicator"/> BRIFAN TECH <small>EXPERIENCIA INTERACTIVA</small></div>
          <button aria-label="Redes y conectividad" className="hotspot hotspot-network" onClick={() => {showCategory('Redes y conectividad');document.getElementById('explorar')?.scrollIntoView()}}><Network size={15}/><span>Redes y conectividad</span><i/></button>
          <button aria-label="Inteligencia artificial" className="hotspot hotspot-ai" onClick={() => {showCategory('Inteligencia artificial');document.getElementById('explorar')?.scrollIntoView()}}><BrainCircuit size={15}/><span>Inteligencia artificial</span><i/></button>
          <button aria-label="Ciberseguridad" className="hotspot hotspot-security" onClick={() => {showCategory('Ciberseguridad');document.getElementById('explorar')?.scrollIntoView()}}><ShieldCheck size={15}/><span>Ciberseguridad</span><i/></button>
          <div className="panorama-caption"><b>{panoramaMode === 'panorama' ? '01 / PANORAMA INMERSIVO' : '02 / MAPA DE CONEXIONES'}</b><span>{panoramaMode === 'panorama' ? 'Arquitectura digital · Profundidad 3D · Movimiento ambiental' : 'Nodos activos · Rutas de datos · Ecosistema conectado'}</span></div>
          <div className="panorama-coordinates">BRIFAN TECH <span>•</span> MAPA 3D <span>•</span> 2026</div>
        </div>
      </section>
      <section id="comunidad" className="wrap py-20"><div className="community-panel"><div className="relative z-10 max-w-2xl"><span className="section-kicker">COMUNIDAD</span><h2 className="mt-4 text-3xl font-black sm:text-4xl">Tu experiencia también puede <span className="gradient-text">inspirar.</span></h2><p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">Comparte una solución que te haya funcionado, publica tus guías y aprende de otros estudiantes y profesionales de tecnología.</p>{session ? <button className="btn-primary mt-7" onClick={() => { setPublishMessage(''); setPublishOpen(true) }}>Publicar contenido <ArrowUpRight size={16}/></button> : <button className="btn-primary mt-7" onClick={() => {setAuthMode("signup");setAuthOpen(true);setAuthMessage("")}}>Crear cuenta gratis <ArrowUpRight size={16}/></button>}</div><div className="community-symbol"><Layers3 size={100} strokeWidth={.7}/></div></div></section>
    </main>
    <footer id="nosotros" className="border-t border-white/[.08]"><div className="wrap flex flex-col gap-5 py-8 text-xs text-slate-400 md:flex-row md:items-center md:justify-between"><div className="flex items-center gap-3"><img width="32" height="32" alt="JOSEFRO" src={import.meta.env.BASE_URL + 'josefro-mark.svg'}/><b className="tracking-[.14em] text-slate-300">BRIFAN TECH</b><span>© 2026 · JOSEFRO</span></div><p>Explora. Aprende. Comparte.</p><a href="https://github.com/JOSEFRO/BRIFAN-TECH" target="_blank" rel="noreferrer" className="hover:text-cyan-300">Código en GitHub <ArrowUpRight size={13} className="inline"/></a></div></footer>
    {settingsOpen && session && <SettingsPanel session={session} onClose={() => setSettingsOpen(false)} />}
    {myPostsOpen && session && <div className="modal-backdrop resource-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setMyPostsOpen(false)}}>
      <section className="resource-reader publish-reader" role="dialog" aria-modal="true" aria-labelledby="my-posts-title">
        <button className="modal-close" onClick={()=>setMyPostsOpen(false)} aria-label="Cerrar"><X size={18}/></button>
        <span className="section-kicker">BRIFAN / MI ESPACIO</span><h2 id="my-posts-title">Mis publicaciones</h2>
        <p className="reader-excerpt">Consulta tus aportes, revisa su estado y elimina los que hayas enviado por error.</p>
        {myPostsMessage && <p className="auth-message" role="status">{myPostsMessage}</p>}
        {myArticles.length===0 ? <p className="py-8 text-sm text-slate-400">Todavía no has enviado publicaciones.</p> : <div className="grid gap-3">{myArticles.map(article=><article key={article.id} className="rounded-xl border border-white/10 bg-white/[.03] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-cyan-300">{article.categories?.name ?? 'Tecnología'}</span><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">{({draft:'Borrador',pending:'En revisión',published:'Publicada',rejected:'Rechazada',archived:'Archivada'} as Record<string,string>)[article.status] ?? article.status}</span></div>
          <h3 className="mt-2 font-bold text-white">{article.title}</h3><p className="mt-2 text-sm text-slate-400">{article.excerpt}</p>
          <div className="mt-4 flex flex-wrap gap-2">{['draft','pending'].includes(article.status) && <button className="btn-secondary" onClick={()=>editMyArticle(article)}>Editar publicación</button>}<button className="btn-ghost" onClick={()=>{if(window.confirm('¿Eliminar esta publicación y sus archivos adjuntos? Esta acción no se puede deshacer.')) void deleteMyArticle(article)}}>Eliminar publicación</button></div>
        </article>)}</div>}
        <button className="btn-secondary mt-5" onClick={()=>void loadMyArticles()}>Actualizar lista</button>
      </section>
    </div>}
    {adminOpen && isAdmin && <div className="modal-backdrop resource-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setAdminOpen(false)}}>
      <section className="resource-reader publish-reader" role="dialog" aria-modal="true" aria-labelledby="admin-title">
        <button className="modal-close" onClick={()=>setAdminOpen(false)} aria-label="Cerrar"><X size={18}/></button>
        <span className="section-kicker">BRIFAN / MODERACIÓN</span><h2 id="admin-title">Administración de publicaciones</h2>
        <p className="reader-excerpt">Revisa los aportes de la comunidad antes de publicarlos.</p>
        {adminMessage && <p className="auth-message" role="status">{adminMessage}</p>}
        {pendingArticles.length===0 ? <p className="py-8 text-sm text-slate-400">No hay publicaciones pendientes de revisión.</p> : <div className="grid gap-3">{pendingArticles.map(article=><article key={article.id} className="rounded-xl border border-white/10 bg-white/[.03] p-4"><span className="text-xs text-cyan-300">{article.categories?.name ?? 'Tecnología'}</span><h3 className="mt-2 font-bold text-white">{article.title}</h3><p className="mt-2 text-sm text-slate-400">{article.excerpt}</p><div className="mt-4 flex flex-wrap gap-2"><button className="btn-primary" onClick={()=>void moderateArticle(article.id,'published')}>Aprobar y publicar</button><button className="btn-secondary" onClick={()=>void moderateArticle(article.id,'rejected')}>Rechazar</button></div></article>)}</div>}
        <button className="btn-secondary mt-5" onClick={()=>void loadPendingArticles()}>Actualizar lista</button>
      </section>
    </div>}
    {publishOpen && <div className="modal-backdrop resource-backdrop" role="presentation" onMouseDown={(event) => {if(event.target === event.currentTarget && !publishBusy) setPublishOpen(false)}}>
      <section className="resource-reader publish-reader" role="dialog" aria-modal="true" aria-labelledby="publish-title">
        <button className="modal-close" onClick={() => setPublishOpen(false)} aria-label="Cerrar" disabled={publishBusy}><X size={18}/></button>
        <span className="section-kicker">BRIFAN / CONTRIBUCIONES</span>
        <h2 id="publish-title">{editingArticleId ? 'Edita tu publicación.' : 'Comparte tu conocimiento.'}</h2>
        <p className="reader-excerpt">{editingArticleId ? 'Actualiza el contenido. Al guardar, volverá a revisión antes de publicarse.' : 'Crea una guía, tutorial o recurso. Tu contenido se enviará a revisión antes de aparecer públicamente en la biblioteca.'}</p>
        <form className="publish-form" onSubmit={submitArticle}>
          <label>Título<input value={publishTitle} onChange={e => setPublishTitle(e.target.value)} minLength={8} maxLength={180} required placeholder="Ej. Configuración básica de VLAN"/></label>
          <div className="publish-fields">
            <label>Categoría<select value={publishCategory} onChange={e => setPublishCategory(e.target.value)}>{categories.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></label>
            <label>Tipo<select value={publishType} onChange={e => setPublishType(e.target.value)}><option value="guide">Guía</option><option value="tutorial">Tutorial</option><option value="article">Artículo</option><option value="resource">Recurso</option><option value="news">Noticia</option><option value="snippet">Fragmento</option></select></label>
            <label>Nivel<select value={publishLevel} onChange={e => setPublishLevel(e.target.value)}><option value="beginner">Principiante</option><option value="intermediate">Intermedio</option><option value="advanced">Avanzado</option><option value="all">Todos</option></select></label>
          </div>
          <label>Resumen<textarea value={publishExcerpt} onChange={e => setPublishExcerpt(e.target.value)} maxLength={400} required rows={2} placeholder="Explica brevemente qué aprenderá el lector."/></label>
          <div className="publish-editor-wrap">
            <div className="publish-editor-heading"><strong>Editor de contenido</strong><span>Formato visual con salida Markdown</span></div>
            <div className="publish-editor-tabs"><button type="button" className={editorView==='write'?'active':''} onClick={()=>setEditorView('write')}>Escribir</button><button type="button" className={editorView==='preview'?'active':''} onClick={()=>setEditorView('preview')}>Vista previa</button></div>
            {editorView==='write' ? <Suspense fallback={<div role="status" className="brifan-editor-loading">Cargando editor…</div>}><RichMarkdownEditor value={publishBody} onChange={setPublishBody}/></Suspense> : <div className="publish-live-preview">{publishBody.trim()?renderArticleBody(publishBody):<p className="preview-empty">Tu vista previa aparecerá aquí.</p>}</div>}
            <p className="editor-tip">Puedes dar formato como en un procesador de texto, añadir enlaces e insertar imágenes por URL o videos de YouTube. El contenido se conserva en Markdown para mantener compatibilidad con las guías existentes.</p>
          </div>
          <label>Imágenes y archivos<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain,text/markdown,text/csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/zip" onChange={event => { const incoming = Array.from(event.target.files ?? []); setPublishFiles(current => [...current, ...incoming].slice(0, 8)); event.target.value = '' }} /></label>
          <p className="upload-help">Hasta 8 archivos por publicación · máximo 50 MB por archivo. Imágenes, PDF, Office, CSV, texto y ZIP.</p>
          {publishFiles.length > 0 && <ul className="upload-list">{publishFiles.map((file, index) => <li key={file.name + file.lastModified + index}><span>{file.name} <small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></span><button type="button" onClick={() => setPublishFiles(current => current.filter((_, i) => i !== index))}>Quitar</button></li>)}</ul>}
          {publishMessage && <p className="auth-message" role="status">{publishMessage}</p>}
          <button className="btn-primary auth-submit" type="submit" disabled={publishBusy}>{publishBusy ? 'Guardando…' : editingArticleId ? 'Guardar cambios y enviar a revisión' : 'Enviar a revisión'}</button>
        </form>
      </section>
    </div>}
    {selectedResource && <div className="modal-backdrop resource-backdrop" role="presentation" onMouseDown={(event) => {if(event.target === event.currentTarget) setSelectedResource(null)}}>
      <section className="resource-reader guide-reader" role="dialog" aria-modal="true" aria-labelledby="resource-reader-title">
        <button className="modal-close" onClick={() => setSelectedResource(null)} aria-label="Cerrar guía"><X size={18}/></button>
        <span className="section-kicker">{selectedResource.type ?? 'RECURSO'} / {selectedResource.category}</span>
        <h2 id="resource-reader-title">{selectedResource.title}</h2>
        <div className="reader-meta"><span>{selectedResource.level}</span><span>{selectedResource.time}</span></div>
        {selectedResource.excerpt && <p className="reader-excerpt">{selectedResource.excerpt}</p>}
        <div className="reader-content"><GuideMarkdown content={selectedResource.body || selectedResource.body_md || selectedResource.content || 'Este recurso todavía no tiene contenido disponible. Vuelve a intentarlo más adelante.'} /></div>
        <section className="reader-discussion" aria-labelledby="discussion-title">
          <div className="discussion-heading"><div><span className="section-kicker">COMUNIDAD / DISCUSIÓN</span><h3 id="discussion-title">Comparte tu perspectiva</h3></div><span className="discussion-count">{readerComments.length} comentarios</span></div>
          {isSupabaseConfigured && selectedResource.id ? <>
            <div className="discussion-list">
              {readerComments.length === 0 ? <p className="discussion-empty">Todavía no hay comentarios. Puedes iniciar la conversación.</p> : readerComments.map(comment => <article className="discussion-item" key={comment.id}><div className="discussion-avatar">{String(comment.profiles?.display_name || comment.profiles?.username || 'U').slice(0,1).toUpperCase()}</div><div><div className="discussion-author">{comment.profiles?.display_name || comment.profiles?.username || 'Miembro'} <time>{new Date(comment.created_at).toLocaleDateString('es-DO')}</time></div><p>{comment.body}</p></div></article>)}
            </div>
            <form className="discussion-form" onSubmit={submitComment}>
              <label htmlFor="comment-body">Tu comentario</label>
              <textarea id="comment-body" value={commentDraft} onChange={event => setCommentDraft(event.target.value)} maxLength={3000} rows={3} placeholder={session ? 'Aporta una idea, pregunta o experiencia…' : 'Inicia sesión para comentar…'} required />
              <div className="discussion-actions"><span>{commentDraft.length}/3000</span><button className="btn-primary" type="submit" disabled={commentBusy || !commentDraft.trim()}>{commentBusy ? 'Publicando…' : 'Publicar comentario'}</button></div>
            </form>
          </> : <p className="discussion-empty">Los comentarios estarán disponibles cuando el recurso se publique en la biblioteca.</p>}
          {commentMessage && <p className="discussion-feedback" role="status">{commentMessage}</p>}
        </section>
        {readerAttachments.length > 0 && <div className="reader-attachments"><h3>Archivos adjuntos</h3><div>{readerAttachments.map(file => file.type.startsWith('image/') ? <a href={file.url} target="_blank" rel="noreferrer" key={file.url}><img src={file.url} alt={file.name}/><span>{file.name}</span></a> : <a className="reader-file" href={file.url} target="_blank" rel="noreferrer" key={file.url}><FileText size={18}/><span>{file.name}</span><ArrowUpRight size={14}/></a>)}</div></div>}
      </section>
    </div>}
    {authOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {if(event.target === event.currentTarget) setAuthOpen(false)}}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="modal-close" onClick={() => setAuthOpen(false)} aria-label="Cerrar"><X size={18}/></button>
        <span className="section-kicker">BRIFAN / CUENTA</span>
        <h2 id="auth-title">{authMode === 'signup' ? 'Únete a la comunidad' : 'Qué bueno tenerte de vuelta'}</h2>
        <p>{authMode === 'signup' ? 'Crea tu cuenta para guardar recursos y participar.' : 'Accede para guardar tus publicaciones favoritas.'}</p>
        <form onSubmit={(event) => {event.preventDefault(); void submitAuth()}}>
          {authMode === 'signup' && <label>Nombre visible<input value={authName} onChange={event => setAuthName(event.target.value)} required minLength={2} maxLength={60} placeholder="Cómo te conocerá la comunidad"/></label>}
          <label>Correo electrónico<input type="email" value={authEmail} onChange={event => setAuthEmail(event.target.value)} required autoComplete="email" placeholder="tu@correo.com"/></label>
          <label>Contraseña<input type="password" value={authPassword} onChange={event => setAuthPassword(event.target.value)} required minLength={8} autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} placeholder="Mínimo 8 caracteres"/></label>
          {authMessage && <p className="auth-message" role="status">{authMessage}</p>}
          <button className="btn-primary auth-submit" type="submit" disabled={authBusy}>{authBusy ? 'Procesando…' : authMode === 'signup' ? 'Crear cuenta' : 'Iniciar sesión'}</button>
        </form>
        <button className="auth-switch" onClick={() => {setAuthMode(authMode === 'signup' ? 'signin' : 'signup');setAuthMessage('')}}>{authMode === 'signup' ? '¿Ya tienes cuenta? Inicia sesión' : '¿Primera vez? Crea una cuenta'}</button>
      </section>
    </div>}

  </div>
}
