import Link from 'next/link';
import {notFound} from 'next/navigation';
import {notes} from '../../../lib/content';
import {Arrow} from '../../../components/brand';
import {Architecture} from '../../../components/experience';
import {ContactCTA} from '../../../components/footer';
export function generateStaticParams(){return notes.map(n=>({slug:n.slug}))}
export async function generateMetadata({params}){const {slug}=await params;const note=notes.find(n=>n.slug===slug);return{title:note?.title||'Perspective',description:note?.summary}}
export default async function Perspective({params}){const {slug}=await params;const note=notes.find(n=>n.slug===slug);if(!note)notFound();return <main id="main"><header className="wrap detail-hero article-hero"><nav className="breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/#perspectives">Perspectives</Link></nav><p className="eyebrow" data-reveal>{note.category} / OMNITRIDENTAI</p><h1 data-reveal>{note.title}</h1><p data-reveal>{note.summary}</p></header><div className="article-banner" aria-hidden="true"><Architecture/></div><article className="article-body">{note.paragraphs.map(p=><p key={p} data-reveal>{p}</p>)}<Link href="/#perspectives" className="text-link">All perspectives <Arrow/></Link></article><ContactCTA/></main>}
