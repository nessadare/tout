import { T } from '@constants';

export const SEED_TILES = [
  {
    id:"t1", title:"Discrete Math", emoji:"∑", color:T.violet,
    tags:["Study","Deep-Work"], pinned:false, w:2, h:2,
    widgets:[{
      id:"w1", type:"task", title:"Problem Sets",
      data:{ tasks:[
        { id:"k1", text:"Complete Problem Set 4", done:false },
        { id:"k2", text:"Review Chapter 6: Graph Coloring", done:true },
        { id:"k3", text:"Office hours — Prof. Reif Thurs", done:false },
      ]},
      ghosts:[
        { id:"g1", text:"Review prerequisites for PS 2",
          rationale:"PS2 directly builds on PS1 — quick scan pays off.", status:"proposed" },
      ],
    }],
  },
  {
    id:"t2", title:"Hairdressers", emoji:"✦", color:T.teal,
    tags:["Personal","Durham"], pinned:false, w:1, h:2,
    widgets:[{
      id:"w2", type:"resource", title:"Durham Salons",
      data:{ items:[
        { id:"r1", title:"Kutting Edge", subtitle:"Durham · $$", rating:4, tag:"Favourite" },
        { id:"r2", title:"Floyd's 99", subtitle:"9th St · $", rating:3, tag:"Budget" },
        { id:"r3", title:"The Groomsmen", subtitle:"Downtown · $$$", rating:5, tag:"Premium" },
      ]},
      ghosts:[
        { id:"g3", text:"Add Kutting Edge price list from Instagram",
          rationale:"Card missing pricing — found it on their IG story.", status:"proposed" },
      ],
    }],
  },
  {
    id:"t3", title:"DJing", emoji:"◈", color:T.rose,
    tags:["Creative","Personal"], pinned:true, w:1, h:1,
    widgets:[{
      id:"w3", type:"task", title:"Upcoming Tasks",
      data:{ tasks:[
        { id:"k5", text:"Finish April mix for SoundCloud", done:false },
        { id:"k6", text:"Test new Pioneer DDJ settings", done:false },
        { id:"k7", text:"Export stem files for collab", done:true },
      ]},
      ghosts:[],
    }],
  },
  {
    id:"t4", title:"Bible Study", emoji:"⟁", color:T.gold,
    tags:["Faith","Personal"], pinned:false, w:1, h:1,
    widgets:[{
      id:"w4", type:"mediagrid", title:"Verses",
      data:{ items:[
        { id:"m1", text:"Philippians 4:13", source:"NIV" },
        { id:"m2", text:"Proverbs 3:5-6", source:"NIV" },
        { id:"m3", text:"Romans 8:28", source:"ESV" },
        { id:"m4", text:"Isaiah 41:10", source:"NIV" },
      ]},
      ghosts:[],
    }],
  },
  {
    id:"t5", title:"French Essay", emoji:"◉", color:T.lime,
    tags:["Study","Deep-Work"], pinned:false, w:1, h:1,
    widgets:[{
      id:"w5", type:"note", title:"Draft",
      data:{ content:"Je pense que la société moderne a besoin de repenser ses valeurs. Dans cet essai, j'analyserai les conséquences du consumérisme sur notre quotidien." },
      ghosts:[
        { id:"g4", text:"Switch paragraph 2 to imparfait",
          rationale:"'analysais' fits continuous past action better than 'ai analysé'.", status:"proposed" },
      ],
    }],
  },
  {
    id:"t6", title:"Health", emoji:"⬡", color:T.lime,
    tags:["Health","Today"], pinned:false, w:1, h:1,
    widgets:[{
      id:"w6", type:"task", title:"Daily Habits",
      data:{ tasks:[
        { id:"k8", text:"Morning run — 5k", done:true },
        { id:"k9", text:"Sleep before 11:30pm", done:false },
        { id:"k10", text:"Protein > 120g", done:true },
      ]},
      ghosts:[],
    }],
  },
  {
    id:"t7", title:"Work Projects", emoji:"◆", color:T.amber,
    tags:["Work","Today"], pinned:false, w:1, h:2,
    widgets:[{
      id:"w7", type:"task", title:"Sprint Tasks",
      data:{ tasks:[
        { id:"k11", text:"Review PR #284", done:true },
        { id:"k12", text:"Update API documentation", done:false },
        { id:"k13", text:"Team standup at 10am", done:true },
        { id:"k14", text:"Deploy staging environment", done:false },
      ]},
      ghosts:[],
    }],
  },
  {
    id:"t8", title:"Reading List", emoji:"∎", color:T.sky,
    tags:["Personal","Creative"], pinned:false, w:1, h:1,
    widgets:[{
      id:"w8", type:"resource", title:"Books",
      data:{ items:[
        { id:"r4", title:"Atomic Habits", subtitle:"James Clear", rating:5, tag:"Reading" },
        { id:"r5", title:"Deep Work", subtitle:"Cal Newport", rating:4, tag:"Queue" },
        { id:"r6", title:"The Pragmatic Programmer", subtitle:"Hunt & Thomas", rating:5, tag:"Done" },
      ]},
      ghosts:[],
    }],
  },
  {
    id:"t9", title:"Meal Prep", emoji:"⬢", color:T.rose,
    tags:["Health","Today"], pinned:false, w:1, h:1,
    widgets:[{
      id:"w9", type:"task", title:"This Week",
      data:{ tasks:[
        { id:"k15", text:"Grocery shopping Sunday", done:false },
        { id:"k16", text:"Prep lunches for Mon-Wed", done:false },
        { id:"k17", text:"Make overnight oats", done:true },
      ]},
      ghosts:[],
    }],
  },
];

export const SEED_SANDBOX = [
  { id:"s1", text:"Look up Ramsey theory before next lecture", type:"note", tags:["Study"] },
  { id:"s2", text:"Borrow turntable needle from Marcus", type:"task", tags:["Creative"] },
  { id:"s3", text:"https://arxiv.org/abs/2401.00000", type:"link", tags:["Study"] },
  { id:"s4", text:"Book haircut appointment by Friday", type:"task", tags:["Personal"] },
  { id:"s5", text:"https://kutting-edge.com/book", type:"link", tags:["Personal"] },
];