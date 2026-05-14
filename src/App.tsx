import { AppShell } from './components/AppShell'
import { QuickAdd } from './components/QuickAdd'
import { FilterTabs } from './components/FilterTabs'
import { TodoList } from './components/TodoList'

export default function App() {
  return (
    <AppShell>
      <QuickAdd />
      <FilterTabs />
      <TodoList />
    </AppShell>
  )
}
