import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
const Index = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // List of implemented modules (existing demo pages)
  const implementedModules = [
    "/button-demo", "/text-input-demo", "/login-demo", "/dropdown-demo", 
    "/checkbox-radio-demo", "/table-demo", "/modal-demo", "/alert-demo", 
    "/file-upload-demo", "/drag-drop-demo", "/frames-demo", "/dynamic-demo", 
    "/canvas-demo", "/multi-window-demo", "/advanced-button-demo", "/date-picker-demo"
  ];

  const demoPages = [
  // Basic Elements
  {
    title: "Button Demo",
    path: "/button-demo",
    description: "Test button clicks, different button types, and visual feedback",
    difficulty: "Basic",
    elements: ["button", "click events", "state changes"],
    implemented: true
  }, {
    title: "Text Input Demo",
    path: "/text-input-demo",
    description: "Practice text input, validation, and form field interactions",
    difficulty: "Basic",
    elements: ["input fields", "text validation", "keyboard events"],
    implemented: true
  }, {
    title: "Login Form Demo",
    path: "/login-demo",
    description: "Complete login form with username, password, and submission",
    difficulty: "Basic",
    elements: ["forms", "input fields", "form submission", "validation"],
    implemented: true
  }, {
    title: "Dropdown & Select Demo",
    path: "/dropdown-demo",
    description: "Test dropdown menus, select boxes, and option selection",
    difficulty: "Basic",
    elements: ["select elements", "dropdowns", "option handling"],
    implemented: true
  }, {
    title: "Checkboxes & Radio Buttons",
    path: "/checkbox-radio-demo",
    description: "Practice with checkboxes, radio button groups, and selections",
    difficulty: "Basic",
    elements: ["checkboxes", "radio buttons", "form controls"],
    implemented: true
  },
  // Intermediate Elements
  {
    title: "Table Demo",
    path: "/table-demo",
    description: "Extract data from tables, sort columns, and navigate table content",
    difficulty: "Intermediate",
    elements: ["tables", "data extraction", "sorting", "pagination"],
    implemented: true
  }, {
    title: "Modal & Popup Demo",
    path: "/modal-demo",
    description: "Handle modal windows, popups, and overlay interactions",
    difficulty: "Intermediate",
    elements: ["modals", "popups", "overlays", "focus management"],
    implemented: true
  }, {
    title: "Alert Demo",
    path: "/alert-demo",
    description: "Test JavaScript alerts, confirms, and prompt dialogs",
    difficulty: "Intermediate",
    elements: ["alerts", "confirms", "prompts", "dialog handling"],
    implemented: true
  }, {
    title: "File Upload Demo",
    path: "/file-upload-demo",
    description: "Practice file selection and upload functionality",
    difficulty: "Intermediate",
    elements: ["file inputs", "file upload", "file validation"],
    implemented: true
  }, {
    title: "Date Picker Demo",
    path: "/date-picker-demo",
    description: "Test date selection, range picking, and calendar interactions",
    difficulty: "Intermediate",
    elements: ["date pickers", "calendar popups", "date ranges", "form integration", "date validation"],
    implemented: true
  },
  // Advanced Elements
  {
    title: "Drag & Drop Demo",
    path: "/drag-drop-demo",
    description: "Test drag and drop interactions and element positioning",
    difficulty: "Advanced",
    elements: ["drag and drop", "mouse actions", "element positioning"],
    implemented: true
  }, {
    title: "Frames & iFrames Demo",
    path: "/frames-demo",
    description: "Practice switching between frames and iframe content",
    difficulty: "Advanced",
    elements: ["frames", "iframes", "frame switching", "nested content"],
    implemented: true
  }, {
    title: "Dynamic Content Demo",
    path: "/dynamic-demo",
    description: "Handle dynamically loaded content and AJAX responses",
    difficulty: "Advanced",
    elements: ["AJAX", "dynamic content", "waiting strategies", "async loading"],
    implemented: true
  }, {
    title: "Canvas Demo",
    path: "/canvas-demo",
    description: "Interact with HTML5 canvas elements and graphics",
    difficulty: "Advanced",
    elements: ["canvas", "graphics", "drawing", "coordinate testing"],
    implemented: true
  }, {
    title: "Multi-Window Demo",
    path: "/multi-window-demo",
    description: "Practice handling multiple browser windows and tabs",
    difficulty: "Advanced",
    elements: ["multiple windows", "tab switching", "window management"],
    implemented: true
  }, {
    title: "Advanced Button Clicking",
    path: "/advanced-button-demo", 
    description: "Challenging button scenarios testing automation timing and interaction strategies",
    difficulty: "Advanced",
    elements: ["visibility", "stability", "element resolution", "event reception", "enabled state"],
    implemented: true
  },
  // Additional Core Testing Modules
  {
    title: "Navigation & URL Demo",
    path: "/navigation-demo",
    description: "Test browser navigation, URL handling, and history manipulation",
    difficulty: "Basic",
    elements: ["browser history", "URL parameters", "hash navigation", "page refresh", "deep linking"],
    implemented: false
  }, {
    title: "Scrolling & Viewport Demo",
    path: "/scrolling-demo",
    description: "Practice infinite scroll, lazy loading, and viewport manipulation",
    difficulty: "Intermediate",
    elements: ["infinite scroll", "lazy loading", "viewport control", "sticky elements", "scroll positioning"],
    implemented: false
  }, {
    title: "Cookie & Storage Demo",
    path: "/cookie-storage-demo",
    description: "Handle cookies, local storage, and session management",
    difficulty: "Intermediate",
    elements: ["cookies", "local storage", "session storage", "data persistence", "storage cleanup"],
    implemented: false
  }, {
    title: "Performance & Timing Demo",
    path: "/performance-demo",
    description: "Measure page load times, animation timing, and performance metrics",
    difficulty: "Intermediate",
    elements: ["load timing", "resource monitoring", "animation timing", "performance metrics", "lighthouse scores"],
    implemented: false
  }, {
    title: "Authentication & Sessions Demo",
    path: "/auth-demo",
    description: "Test OAuth flows, session management, and multi-factor authentication",
    difficulty: "Intermediate",
    elements: ["OAuth", "session handling", "multi-factor auth", "login persistence", "logout scenarios"],
    implemented: false
  }, {
    title: "Download & Print Demo",
    path: "/download-print-demo",
    description: "Practice file downloads, print dialogs, and PDF generation",
    difficulty: "Intermediate",
    elements: ["file downloads", "print handling", "PDF generation", "download progress", "file verification"],
    implemented: false
  }, {
    title: "Network Intercept Demo",
    path: "/network-demo",
    description: "Mock API responses, simulate network failures, and test offline mode",
    difficulty: "Advanced",
    elements: ["API mocking", "network simulation", "request modification", "response delays", "offline testing"],
    implemented: false
  }, {
    title: "Shadow DOM Demo",
    path: "/shadow-dom-demo",
    description: "Navigate shadow DOM trees and interact with custom elements",
    difficulty: "Advanced",
    elements: ["shadow DOM", "custom elements", "nested shadows", "element encapsulation", "shadow forms"],
    implemented: false
  }, {
    title: "Mobile & Touch Demo",
    path: "/mobile-touch-demo",
    description: "Simulate touch gestures, mobile viewports, and orientation changes",
    difficulty: "Advanced",
    elements: ["touch gestures", "mobile viewport", "orientation change", "touch events", "mobile interactions"],
    implemented: false
  }, {
    title: "Vehicle Simulator",
    path: "/vehicle-simulator",
    description: "3D Mars rover terrain navigation with physics-based controls",
    difficulty: "Expert",
    elements: ["three.js", "vehicle physics", "terrain generation", "multi-input controls", "telemetry display"],
    implemented: true
  }, {
    title: "3D Chess",
    path: "/3d-chess",
    description: "5×5×5 Raumschach three-dimensional chess with strategic depth",
    difficulty: "Expert",
    elements: ["three.js", "3D chess logic", "multi-level gameplay", "orbit controls", "game state management"],
    implemented: true
  }, {
    title: "WebSocket & Real-time Demo",
    path: "/websocket-demo",
    description: "Test WebSocket connections, real-time updates, and live data streams",
    difficulty: "Advanced",
    elements: ["WebSocket", "real-time data", "connection handling", "message queues", "live updates"],
    implemented: false
  }];
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Basic":
        return "bg-demo-success";
      case "Intermediate":
        return "bg-demo-warning";
      case "Advanced":
        return "bg-destructive";
      default:
        return "bg-muted";
    }
  };
  return <div className="min-h-screen bg-background">
      {/* NASA Mission Control Header */}
      <div className="nasa-panel border-b-2 border-primary bg-card">
        <div className="container mx-auto px-4 py-3">
          {/* Mission Status Bar */}
          <div className="mb-4 text-xs nasa-display">
            <div className="grid grid-cols-3 items-center">
              <div className="text-primary text-sm">CONSOLE 001 READY</div>
              <span className="text-foreground text-center text-sm">□ MISSION TIME: {currentTime.toLocaleTimeString('en-US', { timeZone: 'UTC', hour12: false })} UTC</span>
              <div className="flex justify-end">
                <ThemeToggle />
              </div>
            </div>
          </div>
          
          {/* Main Control Panel */}
          <div className="nasa-panel p-4 mb-4">
            <div className="text-center">
              <div className="mb-4 font-futura">
                <div className="text-xs text-muted-foreground tracking-[0.3em] mb-2">VALET NETWORK SYSTEMS</div>
                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-primary font-futura tracking-[0.15em] drop-shadow-lg mb-2">
                  TEST TRACK
                </h1>
                <div className="text-xs sm:text-sm text-accent tracking-[0.2em] mb-4 font-futura">AUTONOMOUS AGENT TRAINING FACILITY</div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 max-w-4xl mx-auto">
                <div className="nasa-panel p-3 md:p-4">
                  <div className="text-xs text-primary mb-1">MISSION OBJECTIVE</div>
                  <div className="text-xs md:text-sm text-foreground">Web automation testing protocols and validation procedures</div>
                </div>
                <div className="nasa-panel p-3 md:p-4">
                  <div className="text-xs text-accent mb-1">SYSTEMS STATUS</div>
                  <div className="text-xs md:text-sm text-foreground">All training modules operational and ready for deployment</div>
                </div>
                <div className="nasa-panel p-3 md:p-4">
                  <div className="text-xs text-destructive mb-1">CAUTION</div>
                  <div className="text-xs md:text-sm text-foreground">May cause occasional smiles • Side effects include increased curiosity</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mission Control Modules */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-primary font-futura tracking-wide mb-2">TRAINING MODULES</h2>
          <div className="h-1 bg-primary w-32 mb-4"></div>
          <p className="text-muted-foreground text-sm font-futura">Select operational module for automated systems testing</p>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {demoPages.map((demo, index) => {
            const ModuleContent = (
              <div className={`nasa-panel h-full transition-all duration-300 p-6 ${
                demo.implemented 
                  ? 'hover:shadow-lg hover:border-primary cursor-pointer' 
                  : 'opacity-50 cursor-not-allowed bg-muted/30'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xs text-primary font-futura tracking-wide">MODULE {String(index + 1).padStart(3, '0')}</div>
                  <Badge variant={demo.difficulty === 'Basic' ? 'secondary' : demo.difficulty === 'Intermediate' ? 'default' : 'destructive'} className="font-futura text-xs">
                    {demo.difficulty.toUpperCase()}
                  </Badge>
                </div>
                
                <h3 className={`text-lg font-black font-futura tracking-wide mb-3 ${
                  demo.implemented 
                    ? 'text-foreground group-hover:text-primary transition-colors' 
                    : 'text-muted-foreground'
                }`}>
                  {demo.title}
                </h3>
                
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  {demo.description}
                </p>
                
                <div className="space-y-2">
                  <div className="text-xs text-accent font-futura tracking-wide">OPERATIONAL ELEMENTS:</div>
                  <div className="flex flex-wrap gap-1">
                    {demo.elements.map((element, elementIndex) => <span key={elementIndex} className="px-2 py-1 bg-secondary text-secondary-foreground text-xs font-futura">
                        {element}
                      </span>)}
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-border">
                  <div className={`text-xs font-futura tracking-wide ${
                    demo.implemented ? 'text-primary' : 'text-muted-foreground'
                  }`}>
                    {demo.implemented ? '◉ READY FOR DEPLOYMENT' : '◯ OFFLINE'}
                  </div>
                </div>
              </div>
            );

            return demo.implemented ? (
              <Link key={index} to={demo.path} className="group">
                {ModuleContent}
              </Link>
            ) : (
              <div key={index}>
                {ModuleContent}
              </div>
            );
          })}
        </div>
        
        {/* Mission Control Footer */}
        <div className="mt-12">
          <div className="nasa-panel p-8">
            <div className="text-center">
              <h3 className="text-lg font-black text-primary font-futura tracking-wide mb-4">MISSION CONTROL PARAMETERS</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                <div className="text-center">
                  <div className="text-primary text-2xl nasa-display mb-2">◉</div>
                  <div className="text-xs text-accent font-futura mb-1">AGENT COMPATIBLE</div>
                  <div className="text-foreground">All elements properly tagged for automation frameworks</div>
                </div>
                <div className="text-center">
                  <div className="text-accent text-2xl nasa-display mb-2">⚠</div>
                  <div className="text-xs text-accent font-futura mb-1">ELEMENT MAPPING</div>
                  <div className="text-foreground">Consistent ID and class naming conventions throughout</div>
                </div>
                <div className="text-center">
                  <div className="text-destructive text-2xl nasa-display mb-2">⬆</div>
                  <div className="text-xs text-accent font-futura mb-1">PROGRESSIVE COMPLEXITY</div>
                  <div className="text-foreground">Training modules increase in difficulty and scope</div>
                </div>
                <div className="text-center">
                  <div className="text-primary text-2xl nasa-display mb-2">□</div>
                  <div className="text-xs text-accent font-futura mb-1">MISSION SCENARIOS</div>
                  <div className="text-foreground">Real-world testing situations and edge cases</div>
                </div>
              </div>
              
              {/* About Link */}
              <div className="mt-8 pt-6 border-t border-border text-center">
                <Link 
                  to="/about" 
                  className="text-xs text-accent hover:text-primary transition-colors font-futura tracking-wide"
                >
                  ◉ ABOUT MISSION CONTROL
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export default Index;