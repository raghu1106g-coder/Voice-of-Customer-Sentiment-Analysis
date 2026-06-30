import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout        from './layouts/Layout'
import Dashboard     from './pages/Dashboard'
import Products      from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import SemanticSearch from './pages/SemanticSearch'
import Analysis      from './pages/Analysis'
import ExclusiveReport from './pages/ExclusiveReport'
import ReviewIntelligence from './pages/ReviewIntelligence'
import Issues        from './pages/Issues'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index           element={<Dashboard />}      />
          <Route path="products" element={<Products />}       />
          <Route path="products/:asin" element={<ProductDetail />} />
          <Route path="search"   element={<SemanticSearch />} />
          <Route path="analysis" element={<Analysis />}       />
          <Route path="report"   element={<ExclusiveReport />} />
          <Route path="review-intelligence" element={<ReviewIntelligence />} />
          <Route path="issues"   element={<Issues />}         />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
