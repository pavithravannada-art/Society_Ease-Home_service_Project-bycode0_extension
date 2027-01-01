const products = {
  AC: { label: 'Air conditioner', color: '#d9f0ea' },
  TV: { label: 'Television', color: '#e6e8fb' },
  Fridge: { label: 'Refrigerator', color: '#e0effa' },
  'Washing Machine': { label: 'Washing machine', color: '#e4f3e8' },
  'RO Purifier': { label: 'Water purifier', color: '#dff2f4' },
  Furniture: { label: 'Furniture', color: '#f5e9da' },
  Other: { label: 'Other appliance', color: '#eee7f5' },
};

function ProductShape({ type }) {
  if (type === 'AC') {
    return <><rect x="34" y="36" width="92" height="42" rx="12" fill="#fff" /><path d="M47 62h66" stroke="#a8c6bf" strokeWidth="3" strokeLinecap="round" /><path d="M55 82v12m25-12v12m25-12v12" stroke="#45a78c" strokeWidth="3" strokeLinecap="round" /><circle cx="111" cy="49" r="3" fill="#54bb9f" /></>;
  }
  if (type === 'TV') {
    return <><rect x="30" y="31" width="101" height="65" rx="9" fill="#24364a" /><rect x="36" y="37" width="89" height="53" rx="5" fill="#b9d9ee" /><path d="M39 79 64 57l15 13 17-20 27 28v12H39z" fill="#85c6b1" /><path d="M72 98v9m18-9v9m-26 3h36" stroke="#53677b" strokeWidth="4" strokeLinecap="round" /></>;
  }
  if (type === 'Fridge') {
    return <><rect x="48" y="20" width="65" height="105" rx="12" fill="#fff" /><path d="M48 70h65" stroke="#c4d6e2" strokeWidth="3" /><path d="M99 39v18m0 23v17" stroke="#6e9db1" strokeWidth="4" strokeLinecap="round" /><rect x="55" y="27" width="51" height="37" rx="6" fill="#edf6fa" /><circle cx="68" cy="43" r="7" fill="#b5d9e6" /></>;
  }
  if (type === 'Washing Machine') {
    return <><rect x="45" y="22" width="72" height="103" rx="13" fill="#fff" /><rect x="54" y="31" width="54" height="17" rx="6" fill="#eff5f2" /><circle cx="81" cy="82" r="27" fill="#bde1d3" /><circle cx="81" cy="82" r="20" fill="#7fc4aa" /><path d="M69 85c7-10 16-10 24 0" fill="none" stroke="#e9fbf4" strokeWidth="4" strokeLinecap="round" /><circle cx="98" cy="39" r="3" fill="#48a683" /></>;
  }
  if (type === 'RO Purifier') {
    return <><rect x="52" y="25" width="61" height="96" rx="15" fill="#fff" /><rect x="61" y="34" width="43" height="51" rx="10" fill="#e6f5f6" /><path d="M82 41c-8 11-12 17-12 24a12 12 0 0 0 24 0c0-7-4-13-12-24z" fill="#69c3cb" /><path d="M82 92v12m-14 0h28" stroke="#76aeb2" strokeWidth="4" strokeLinecap="round" /></>;
  }
  if (type === 'Furniture') {
    return <><path d="M39 75a12 12 0 0 1 24 0v13h51V75a12 12 0 0 1 24 0v28H39z" transform="translate(-6 -5)" fill="#d89d6c" /><path d="M40 81h86v24H40z" rx="8" fill="#e8b786" /><path d="M49 105v13m68-13v13" stroke="#9f6c48" strokeWidth="5" strokeLinecap="round" /><path d="M51 84v16m65-16v16" stroke="#f4d4b2" strokeWidth="3" /></>;
  }
  return <><rect x="44" y="31" width="76" height="82" rx="18" fill="#fff" /><circle cx="82" cy="70" r="24" fill="#e8def2" /><path d="M72 70h20m-10-10v20" stroke="#9a7bb7" strokeWidth="5" strokeLinecap="round" /><path d="M61 113v7m42-7v7" stroke="#82708e" strokeWidth="4" strokeLinecap="round" /></>;
}

export default function ElectronicsProductImage({ type }) {
  const product = products[type] || products.Other;

  return (
    <svg
      className="product-art"
      viewBox="0 0 160 145"
      role="img"
      aria-label={product.label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="160" height="145" rx="14" fill={product.color} />
      <circle cx="127" cy="28" r="13" fill="#fff" opacity=".5" />
      <circle cx="28" cy="112" r="18" fill="#fff" opacity=".35" />
      <ProductShape type={type} />
      <ellipse cx="81" cy="128" rx="48" ry="5" fill="#4e7664" opacity=".11" />
    </svg>
  );
}
