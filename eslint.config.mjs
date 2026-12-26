import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';
export default [...next, ...ts, { ignores: ['public/**', '.next/**'] }, { rules: { '@next/next/no-img-element': 'off', 'react-hooks/set-state-in-effect': 'off' } }, { files: ['src/components/three/**', 'src/components/fx.tsx'], rules: { 'react-hooks/immutability': 'off', 'react-hooks/refs': 'off', 'react-hooks/purity': 'off' } }];
