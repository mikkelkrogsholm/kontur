'use strict';
// Held out from initial implementation.
const {svg,line}=require('./scenes.cjs');
module.exports={
 vertical:svg(line('M90 30C175 112 27 179 110 276',8,'#702348'),210,310),
 kiss:svg('<path d="M37 99Q163 73 289 99Q163 125 37 99Z" fill="#227164"/>'),
 diagonal:svg(line('M41 54L292 164M76 183L249 31',8,'#b24628')),
 gap:svg(line('M51 31L167 97M182 107L284 165M45 181L151 117M194 90L275 39',7)),
 branch:svg(line('M61 49L172 115L296 55M172 115L172 189',9)),
 window:svg('<path fill="#651543" fill-rule="evenodd" d="M30 110Q170 74 310 110Q170 146 30 110ZM160 105h15v10h-15Z"/>')
};
