import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function NetworkDiagram({ architecture }) {
  const inputDim = architecture?.input_dim ?? 26;
  const hiddenSize = architecture?.hidden_size ?? 48;
  const numLayers = architecture?.num_layers ?? 1;
  const totalParams = architecture?.total_parameters ?? 1345;

  const blocks = [
    {
      title: 'Raw Features',
      badge: '19 columns',
      desc: '6 numeric, 7 ordinal, 6 nominal',
      style: 'border-slate-200 bg-slate-50 text-slate-800',
    },
    {
      title: 'Preprocessor',
      badge: `${inputDim} float32`,
      desc: 'Median/Mode Impute + Scale + OneHot',
      style: 'border-mlflow-200 bg-mlflow-50/70 text-mlflow-900',
    },
    ...Array.from({ length: numLayers }).map((_, idx) => ({
      title: `Hidden Block ${idx + 1}`,
      badge: `Linear(${idx === 0 ? inputDim : hiddenSize}→${hiddenSize})`,
      desc: 'nn.Linear + nn.ReLU()',
      style: 'border-torch-200 bg-torch-50/80 text-torch-900',
    })),
    {
      title: 'Output Head',
      badge: `Linear(${hiddenSize}→1)`,
      desc: 'Predicted Exam_Score',
      style: 'border-emerald-200 bg-emerald-50/80 text-emerald-900',
    },
  ];

  return (
    <div className="card-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">PyTorch StudentMLP Architecture</h3>
          <p className="text-xs text-slate-500">
            Built with <code className="font-mono text-torch-600">nn.Module</code> +{' '}
            <code className="font-mono text-torch-600">nn.Sequential</code> · Loss:{' '}
            <code className="font-mono">MSELoss</code> · Optimizer: <code className="font-mono">Adam</code>
          </p>
        </div>
        <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-slate-900 text-white">
          {totalParams.toLocaleString()} trainable weights
        </span>
      </div>

      <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 overflow-x-auto pb-1">
        {blocks.map((block, idx) => (
          <React.Fragment key={block.title}>
            <div className={`flex-1 min-w-[155px] rounded-xl border p-3.5 ${block.style}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">{block.title}</span>
              </div>
              <div className="mt-1.5 font-mono text-[11px] font-semibold opacity-90">{block.badge}</div>
              <div className="mt-1 text-[11px] opacity-75">{block.desc}</div>
            </div>
            {idx < blocks.length - 1 && (
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
