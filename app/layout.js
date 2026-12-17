import './globals.css';
import './redesign.css';
import Header from '../components/navigation';
import Footer from '../components/footer';
import SmoothScroll from '../components/smooth-scroll';
import Motion from '../components/motion';
export const metadata={metadataBase:new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://www.omnitridentai.com.np'),title:{default:'OmniTridentAi — Ideas to Impact.',template:'%s | OmniTridentAi'},description:'A HAMS Group company turning enterprise ideas into practical AI, resilient cloud platforms, and human-centered intelligence. Engineered in Kathmandu, Nepal.',icons:{icon:'/brand/favicon.png'},openGraph:{title:'OmniTridentAi — Ideas to Impact.',description:'Intelligence that moves life forward.',images:[{url:'/brand/sculpture.webp',width:1536,height:1024}]}};
const themeScript="try{document.documentElement.dataset.theme=localStorage.getItem('ota-theme')==='light'?'light':'dark'}catch{}";
export default function RootLayout({children}){return <html lang="en" data-theme="dark" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:themeScript}}/></head><body id="top"><a className="skip-link" href="#main">Skip to content</a><Header/><SmoothScroll/><Motion/>{children}<Footer/></body></html>}
