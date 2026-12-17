import Link from 'next/link';
import {Arrow} from '../components/brand';
export default function NotFound(){return <main id="main" className="not-found wrap"><p className="eyebrow">404 / A NEW DIRECTION</p><h1>Let’s find<br/>a way <span className="gold-word">forward.</span></h1><p>This page couldn’t be found. Explore our solutions or start a conversation with our team.</p><Link className="button navy" href="/">Back to home <Arrow diagonal/></Link></main>}
