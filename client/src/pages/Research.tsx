import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Search, Download, Eye, FileText, Upload, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Research() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showUpload, setShowUpload] = useState(false);
  const itemsPerPage = 5;

  const documents = [
    {
      id: 1,
      title: 'Lunar Regolith Composition Analysis',
      author: 'Dr. James Mitchell',
      category: 'Geology',
      date: '2026-04-15',
      views: 234,
      downloads: 45,
      tags: ['Moon', 'Geology', 'Artemis'],
      description: 'Comprehensive analysis of lunar regolith samples collected during Artemis I mission.',
      content: 'This research presents detailed findings from the analysis of lunar regolith samples collected during the Artemis I mission. Our findings indicate significant variations in mineral composition across different lunar regions, with implications for future resource extraction and habitat construction. The samples show evidence of water ice deposits in permanently shadowed regions, supporting the hypothesis of subsurface water availability. These results have major implications for long-term lunar settlement planning and resource utilization strategies.'
    },
    {
      id: 2,
      title: 'Advanced Propulsion Systems for Deep Space',
      author: 'Dr. Elena Rossi',
      category: 'Engineering',
      date: '2026-04-10',
      views: 567,
      downloads: 123,
      tags: ['Propulsion', 'Deep Space', 'Innovation'],
      description: 'Novel propulsion concepts for interplanetary and interstellar missions.',
      content: 'This paper explores cutting-edge propulsion technologies including ion drives, plasma engines, and theoretical frameworks for antimatter propulsion. We present detailed performance metrics and feasibility studies for each technology. The research demonstrates that advanced ion propulsion systems could reduce transit time to Mars by 40% compared to current chemical rockets. Our analysis includes cost-benefit assessments and timeline projections for implementation.'
    },
    {
      id: 3,
      title: 'Solar Activity and Space Weather Prediction',
      author: 'Dr. Michael Zhang',
      category: 'Astronomy',
      date: '2026-04-08',
      views: 389,
      downloads: 67,
      tags: ['Solar', 'Weather', 'Prediction'],
      description: 'Methods for predicting solar flares and coronal mass ejections.',
      content: 'Solar activity prediction is crucial for mission planning and crew safety. This research develops machine learning models trained on 25 years of solar observation data. Our predictive algorithms achieve 89% accuracy in forecasting significant solar events 48 hours in advance. The methodology combines satellite data, ground-based observations, and advanced statistical models to provide early warning systems for space weather events.'
    },
    {
      id: 4,
      title: 'Exoplanet Detection and Characterization',
      author: 'Dr. Sarah Johnson',
      category: 'Astronomy',
      date: '2026-04-05',
      views: 612,
      downloads: 156,
      tags: ['Exoplanets', 'Detection', 'Spectroscopy'],
      description: 'Latest techniques in detecting and analyzing exoplanet atmospheres.',
      content: 'The discovery of potentially habitable exoplanets requires sophisticated detection and analysis techniques. This research presents new spectroscopic methods for identifying biosignatures in exoplanet atmospheres. We describe the capabilities of next-generation space telescopes and their potential for detecting signs of life on distant worlds. The paper includes case studies of recently discovered exoplanets and their habitability assessments.'
    },
    {
      id: 5,
      title: 'Radiation Shielding for Long-Duration Missions',
      author: 'Dr. Robert Chen',
      category: 'Engineering',
      date: '2026-04-01',
      views: 445,
      downloads: 89,
      tags: ['Radiation', 'Shielding', 'Safety'],
      description: 'Advanced materials and techniques for protecting astronauts from cosmic radiation.',
      content: 'Radiation exposure is one of the primary challenges for long-duration space missions. This research evaluates novel shielding materials including polyethylene composites and electromagnetic field generators. We present experimental data on radiation attenuation effectiveness and discuss implementation strategies for spacecraft design. The findings suggest that multi-layered passive shielding combined with active electromagnetic deflection could reduce astronaut radiation exposure by 75%.'
    },
    {
      id: 6,
      title: 'Microgravity Effects on Plant Growth',
      author: 'Dr. Lisa Wang',
      category: 'Biology',
      date: '2026-03-28',
      views: 234,
      downloads: 34,
      tags: ['Microgravity', 'Plants', 'ISS'],
      description: 'Research on growing food crops in microgravity environments.',
      content: 'Sustainable food production in space is essential for long-term missions. This research documents experiments conducted aboard the International Space Station studying plant growth in microgravity. Results show that with proper lighting and nutrient delivery systems, crops can achieve 85% of Earth-normal yields. The paper includes protocols for hydroponic systems optimized for space environments and recommendations for crop selection for long-duration missions.'
    },
    {
      id: 7,
      title: 'Quantum Computing Applications in Orbital Mechanics',
      author: 'Dr. David Kumar',
      category: 'Physics',
      date: '2026-03-25',
      views: 567,
      downloads: 112,
      tags: ['Quantum', 'Computing', 'Orbital'],
      description: 'Using quantum computers to solve complex orbital mechanics problems.',
      content: 'Quantum computing offers unprecedented computational power for trajectory optimization. This research demonstrates quantum algorithms for solving multi-body gravitational problems significantly faster than classical computers. We present benchmarks showing 1000x speedup for certain orbital mechanics calculations. The implications for mission planning and real-time trajectory correction are substantial.'
    },
    {
      id: 8,
      title: 'Asteroid Mining Economics and Feasibility',
      author: 'Dr. Patricia Moore',
      category: 'Economics',
      date: '2026-03-20',
      views: 389,
      downloads: 78,
      tags: ['Asteroids', 'Mining', 'Economics'],
      description: 'Economic analysis of asteroid mining as a sustainable space industry.',
      content: 'Asteroid mining represents a potential breakthrough in space resource utilization. This comprehensive economic analysis examines the feasibility of extracting valuable minerals from near-Earth asteroids. We model various extraction scenarios and project profitability timelines. The research suggests that platinum-group metals and rare earth elements could be economically extracted within 15-20 years with current technology development trends.'
    }
  ];

  const categories = ['all', 'Astronomy', 'Engineering', 'Geology', 'Biology', 'Physics', 'Economics'];

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      const categoryMatch = selectedCategory === 'all' || doc.category === selectedCategory;
      const searchMatch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      return categoryMatch && searchMatch;
    });
  }, [selectedCategory, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDocuments = filteredDocuments.slice(startIndex, startIndex + itemsPerPage);

  const selectedDoc = documents.find(d => d.id === selectedDocument);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-background via-card/20 to-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold neon-text mb-2 flex items-center gap-3">
              <BookOpen className="w-8 h-8" />
              Research Database
            </h1>
            <p className="text-muted-foreground">Scientific papers and technical documentation</p>
          </div>
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold rounded-lg transition-all neon-glow"
          >
            <Upload className="w-5 h-5" />
            Upload Paper
          </button>
        </div>

        {/* Upload Form */}
        {showUpload && (
          <Card className="bg-card/50 border-purple-500/20 p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Upload Research Paper</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Title</label>
                <input
                  type="text"
                  placeholder="Paper title"
                  className="w-full px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/50"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Author</label>
                  <input
                    type="text"
                    placeholder="Author name"
                    className="w-full px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                  <select className="w-full px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground focus:outline-none focus:border-cyan-500/50">
                    {categories.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Upload File</label>
                <div className="border-2 border-dashed border-cyan-500/30 rounded-lg p-6 text-center cursor-pointer hover:border-cyan-500/50 transition-colors">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Drag and drop your PDF or click to browse</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 px-4 py-2 bg-purple-500/20 border border-purple-500/50 text-purple-400 font-semibold rounded-lg hover:bg-purple-500/30 transition-all">
                  Upload
                </button>
                <button
                  onClick={() => setShowUpload(false)}
                  className="flex-1 px-4 py-2 bg-white/10 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/20 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Document List */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-3 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search documents by title, author, or tags..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-12 pr-4 py-3 bg-card border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/50 transition-colors"
              />
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50 neon-glow'
                      : 'bg-card border border-border hover:border-cyan-500/30 text-muted-foreground'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : cat}
                </button>
              ))}
            </div>

            {/* Documents List */}
            <div className="space-y-4">
              {paginatedDocuments.map((doc) => (
                <Card
                  key={doc.id}
                  onClick={() => setSelectedDocument(doc.id)}
                  className={`bg-card/50 border-cyan-500/20 hover:border-cyan-500/50 transition-all p-6 cursor-pointer group ${
                    selectedDocument === doc.id ? 'border-cyan-500/50 bg-cyan-500/10' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-cyan-500/20 rounded-lg group-hover:bg-cyan-500/30 transition-colors flex-shrink-0">
                      <FileText className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-foreground group-hover:text-cyan-400 transition-colors mb-2">
                        {doc.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">{doc.description}</p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {doc.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex gap-4">
                          <span>By {doc.author}</span>
                          <span>{doc.date}</span>
                        </div>
                        <div className="flex gap-4">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" /> {doc.views}
                          </span>
                          <span className="flex items-center gap-1">
                            <Download className="w-3 h-3" /> {doc.downloads}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {filteredDocuments.length === 0 && (
              <Card className="bg-card/50 border-cyan-500/20 p-12 text-center">
                <p className="text-muted-foreground">No documents found matching your search.</p>
              </Card>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 px-4">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 text-cyan-400 rounded-lg hover:bg-cyan-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Document Viewer */}
          <div className="lg:col-span-1">
            {selectedDoc ? (
              <Card className="bg-card/50 border-cyan-500/20 p-6 sticky top-8">
                <div className="mb-6 pb-6 border-b border-cyan-500/20">
                  <h2 className="text-xl font-bold text-foreground mb-2">{selectedDoc.title}</h2>
                  <p className="text-sm text-muted-foreground mb-3">By {selectedDoc.author}</p>
                  <Badge className="text-xs">{selectedDoc.category}</Badge>
                </div>

                {/* Document Preview with Pagination */}
                <div className="mb-6 p-4 bg-background rounded-lg border border-cyan-500/20 h-48 overflow-y-auto">
                  <p className="text-sm text-foreground leading-relaxed">{selectedDoc.content}</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="p-3 bg-cyan-500/10 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Views</p>
                    <p className="text-lg font-bold text-cyan-400">{selectedDoc.views}</p>
                  </div>
                  <div className="p-3 bg-purple-500/10 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Downloads</p>
                    <p className="text-lg font-bold text-purple-400">{selectedDoc.downloads}</p>
                  </div>
                </div>

                {/* Download Button */}
                <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white font-semibold rounded-lg transition-all neon-glow">
                  <Download className="w-5 h-5" />
                  Download PDF
                </button>

                {/* Metadata */}
                <div className="mt-6 pt-6 border-t border-cyan-500/20 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Published:</span>
                    <span className="text-foreground">{selectedDoc.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category:</span>
                    <span className="text-foreground">{selectedDoc.category}</span>
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="bg-card/50 border-cyan-500/20 p-6 sticky top-8 text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground">Select a document to view details</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
