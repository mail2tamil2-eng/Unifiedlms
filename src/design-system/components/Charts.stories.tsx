import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart, ChartLegend, DonutChart, LineChart, RingProgress, SegmentBar, chartColor } from './Charts';

const meta = {
  title: 'Components/Charts',
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' }, layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const completion = [
  { label: 'Completed', value: 312, color: chartColor.green },
  { label: 'In Progress', value: 187, color: chartColor.blue },
  { label: 'Yet to Start', value: 94, color: chartColor.neutral },
];

export const Donut: Story = {
  render: () => (
    <div className="w-80 space-y-6">
      <DonutChart
        label="Course completion"
        data={completion}
        className="mx-auto"
        center={
          <>
            <span className="text-2xl font-bold text-fg">593</span>
            <span className="text-xs text-fg-secondary">Total</span>
          </>
        }
      />
      <ChartLegend items={completion.map((d) => ({ ...d, share: `${Math.round((d.value / 593) * 100)}%` }))} />
    </div>
  ),
};

export const Ring: Story = {
  render: () => (
    <div className="flex gap-8">
      <RingProgress value={95} label="95% complete" center={<span className="text-xl font-bold text-fg">95%</span>} />
      <RingProgress value={58} secondary={25} label="58% achieved, 25% in progress" center={<span className="text-xl font-bold text-fg">58%</span>} />
      <RingProgress value={0} label="0% achieved" center={<span className="text-xl font-bold text-fg">0%</span>} />
    </div>
  ),
};

export const Bars: Story = {
  render: () => (
    <div className="w-96">
      <BarChart
        label="Enrollment completions"
        ticks={[0, 150, 300, 450, 600]}
        data={[
          { label: 'Enrolled', values: [450], color: chartColor.blue },
          { label: 'Completed', values: [312], color: chartColor.green },
          { label: 'In Progress', values: [187], color: chartColor.amber },
          { label: 'Not Start', values: [94], color: chartColor.neutral },
        ]}
      />
    </div>
  ),
};

export const StackedBars: Story = {
  render: () => (
    <div className="w-[640px] space-y-4">
      <BarChart
        label="Course status by learner"
        yTitle="Courses Status"
        ticks={[0, 20, 40, 60, 80]}
        series={[
          { label: 'Completed', color: chartColor.green },
          { label: 'Enrolled', color: chartColor.blue },
        ]}
        data={[
          { label: 'manotest12', values: [48, 28] },
          { label: 'prakashraj', values: [18, 27] },
        ]}
      />
      <ChartLegend inline className="justify-center" items={[{ label: 'Enrolled', color: chartColor.blue }, { label: 'Completed', color: chartColor.green }]} />
    </div>
  ),
};

export const Line: Story = {
  render: () => (
    <div className="w-[520px] space-y-4">
      <ChartLegend
        inline
        items={[
          { label: 'Login Count', color: chartColor.blue },
          { label: 'Completion Count', color: chartColor.green },
        ]}
      />
      <LineChart
        label="Platform activity, last 7 days"
        ticks={[0, 20, 40, 60, 80]}
        xLabels={['1', '2', '3', '4', '5', '6', '7']}
        series={[
          { label: 'Login Count', color: chartColor.blue, values: [38, 44, 41, 55, 46, 25, 22] },
          { label: 'Completion Count', color: chartColor.green, values: [8, 22, 26, 31, 29, 21, 7] },
        ]}
      />
    </div>
  ),
};

export const Segments: Story = {
  render: () => (
    <SegmentBar
      className="w-80"
      label="Learning hours by type"
      data={[
        { label: 'E-learning', value: 3.5, color: chartColor.blue },
        { label: 'Classroom', value: 1.8, color: chartColor.green },
        { label: 'Virtual', value: 1.15, color: chartColor.amber },
      ]}
    />
  ),
};
