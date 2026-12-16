import * as React from 'react';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import * as JSXRuntime from 'react/jsx-runtime';
import * as JSXDevRuntime from 'react/jsx-dev-runtime';
import * as GSAP from 'gsap';
import * as ScrollTrigger from 'gsap/ScrollTrigger';
import * as SplitText from 'gsap/SplitText';
import * as Observer from 'gsap/Observer';
import * as Draggable from 'gsap/Draggable';
import * as GSAPReact from '@gsap/react';
import * as Motion from 'motion/react';
import * as OGL from 'ogl';
import * as THREE from 'three';

export const modules = {
  react: React, 'react-dom': ReactDOM, 'react-dom/client': ReactDOMClient,
  'react/jsx-runtime': JSXRuntime, 'react/jsx-dev-runtime': JSXDevRuntime,
  gsap: GSAP, 'gsap/ScrollTrigger': ScrollTrigger, 'gsap/SplitText': SplitText,
  'gsap/Observer': Observer, 'gsap/Draggable': Draggable, '@gsap/react': GSAPReact,
  'motion/react': Motion, 'framer-motion': Motion, ogl: OGL, three: THREE
};

export function mount(Component, report) {
  class Boundary extends React.Component {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    componentDidCatch(error) { report('error', error.message); }
    render() { return this.state.failed ? null : this.props.children; }
  }
  function Ready() { React.useEffect(() => { report('ready'); }, []); return null; }
  ReactDOMClient.createRoot(document.getElementById('root')).render(
    React.createElement(Boundary, null, React.createElement(Component), React.createElement(Ready))
  );
}
