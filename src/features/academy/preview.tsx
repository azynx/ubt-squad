import React from 'react';
import {createRoot} from 'react-dom/client';
import Academy from './Academy';

declare const offlineAudio:Record<string,string>;
createRoot(document.getElementById('app')!).render(<Academy user="preview" audio={offlineAudio}/>);
