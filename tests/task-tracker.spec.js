import { test, expect } from '@playwright/test';

test.describe('Skill Test Lab - Task Tracker', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('adds a new task and clears the input', async ({ page }) => {
    const input = page.getByLabel('New task');
    const addButton = page.getByRole('button', { name: 'Add Task' });

    await input.fill('Write Playwright tests');
    await expect(addButton).toBeEnabled();
    await addButton.click();

    await expect(page.getByRole('checkbox', { name: 'Write Playwright tests' })).toBeVisible();
    await expect(input).toHaveValue('');
  });

  test('completes and uncompletes a task', async ({ page }) => {
    const checkbox = page.getByRole('checkbox', { name: 'Build a simple task tracker' });

    await expect(checkbox).not.toBeChecked();
    await checkbox.check();
    await expect(checkbox).toBeChecked();

    await checkbox.uncheck();
    await expect(checkbox).not.toBeChecked();
  });

  test('deletes a task', async ({ page }) => {
    const taskCheckbox = page.getByRole('checkbox', { name: 'Build a simple task tracker' });
    const deleteButton = page.getByRole('button', { name: 'Delete Build a simple task tracker' });

    await expect(taskCheckbox).toBeVisible();
    await deleteButton.click();
    await page.getByRole('button', { name: 'Confirm delete Build a simple task tracker' }).click();

    await expect(taskCheckbox).not.toBeVisible();
  });

  test('keeps Add Task button disabled for empty and whitespace-only input', async ({ page }) => {
    const input = page.getByLabel('New task');
    const addButton = page.getByRole('button', { name: 'Add Task' });
    const checkboxes = page.getByRole('checkbox');

    await expect(checkboxes).toHaveCount(2);
    await expect(addButton).toBeDisabled();

    await input.fill('   ');
    await expect(addButton).toBeDisabled();
    await expect(checkboxes).toHaveCount(2);
  });

  test('updates task counters correctly after add, toggle, and delete', async ({ page }) => {
    await expect(page.getByText('1 remaining · 1 completed')).toBeVisible();

    await page.getByLabel('New task').fill('Verify counters');
    await page.getByRole('button', { name: 'Add Task' }).click();
    await expect(page.getByText('2 remaining · 1 completed')).toBeVisible();

    await page.getByRole('checkbox', { name: 'Verify counters' }).check();
    await expect(page.getByText('1 remaining · 2 completed')).toBeVisible();

    await page.getByRole('button', { name: 'Delete Verify counters' }).click();
    await page.getByRole('button', { name: 'Confirm delete Verify counters' }).click();
    await expect(page.getByText('1 remaining · 1 completed')).toBeVisible();
  });

  test('handles long task titles', async ({ page }) => {
    const longTitle = 'A'.repeat(150);
    const input = page.getByLabel('New task');

    await input.fill(longTitle);
    await page.getByRole('button', { name: 'Add Task' }).click();

    await expect(page.getByRole('checkbox', { name: longTitle })).toBeVisible();
  });

  test('assigns Medium priority by default', async ({ page }) => {
    await page.getByLabel('New task').fill('Default priority task');
    await page.getByRole('button', { name: 'Add Task' }).click();

    const taskItem = page.getByRole('listitem').filter({ hasText: 'Default priority task' });
    await expect(taskItem.getByText('Medium', { exact: true })).toBeVisible();
  });

  test('assigns explicit High priority', async ({ page }) => {
    await page.getByLabel('New task').fill('High priority task');
    await page.getByLabel('Priority').selectOption('High');
    await page.getByRole('button', { name: 'Add Task' }).click();

    const taskItem = page.getByRole('listitem').filter({ hasText: 'High priority task' });
    await expect(taskItem.getByText('High', { exact: true })).toBeVisible();
  });

  test('assigns explicit Medium priority', async ({ page }) => {
    await page.getByLabel('New task').fill('Medium priority task');
    await page.getByLabel('Priority').selectOption('Medium');
    await page.getByRole('button', { name: 'Add Task' }).click();

    const taskItem = page.getByRole('listitem').filter({ hasText: 'Medium priority task' });
    await expect(taskItem.getByText('Medium', { exact: true })).toBeVisible();
  });

  test('assigns explicit Low priority', async ({ page }) => {
    await page.getByLabel('New task').fill('Low priority task');
    await page.getByLabel('Priority').selectOption('Low');
    await page.getByRole('button', { name: 'Add Task' }).click();

    const taskItem = page.getByRole('listitem').filter({ hasText: 'Low priority task' });
    await expect(taskItem.getByText('Low', { exact: true })).toBeVisible();
  });

  test('resets priority dropdown to Medium after submission', async ({ page }) => {
    const prioritySelect = page.getByLabel('Priority');

    await page.getByLabel('New task').fill('Reset check task');
    await prioritySelect.selectOption('High');
    await page.getByRole('button', { name: 'Add Task' }).click();

    await expect(prioritySelect).toHaveValue('Medium');
  });

  test('persists tasks, completed status, and priority across page reload', async ({ page }) => {
    await page.getByLabel('New task').fill('Persisted task');
    await page.getByLabel('Priority').selectOption('High');
    await page.getByRole('button', { name: 'Add Task' }).click();

    await page.getByRole('checkbox', { name: 'Persisted task' }).check();
    await page.reload();

    const persistedCheckbox = page.getByRole('checkbox', { name: 'Persisted task' });
    await expect(persistedCheckbox).toBeVisible();
    await expect(persistedCheckbox).toBeChecked();

    const taskItem = page.getByRole('listitem').filter({ hasText: 'Persisted task' });
    await expect(taskItem.getByText('High', { exact: true })).toBeVisible();
  });

  test('recovers safely from corrupted localStorage data', async ({ page }) => {
    await page.evaluate(() => {
      window.localStorage.setItem('skill-test-lab.tasks', '{not-valid-json');
    });

    await page.reload();

    await expect(page.getByRole('checkbox', { name: 'Review React composition patterns' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Build a simple task tracker' })).toBeVisible();
  });

  test('shows empty-state message when all tasks are deleted', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete Review React composition patterns' }).click();
    await page.getByRole('button', { name: 'Confirm delete Review React composition patterns' }).click();
    await page.getByRole('button', { name: 'Delete Build a simple task tracker' }).click();
    await page.getByRole('button', { name: 'Confirm delete Build a simple task tracker' }).click();

    await expect(page.getByText('No tasks yet. Add one above!')).toBeVisible();
  });

  test('submits a task using the Enter key', async ({ page }) => {
    const input = page.getByLabel('New task');
    await input.fill('Submitted via Enter');
    await input.press('Enter');

    await expect(page.getByRole('checkbox', { name: 'Submitted via Enter' })).toBeVisible();
    await expect(input).toHaveValue('');
  });

  test('renders cleanly on a 375px mobile viewport without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await expect(page.getByLabel('New task')).toBeVisible();
    await expect(page.getByLabel('Priority')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add Task' })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test('filters tasks by All, Active, and Completed', async ({ page }) => {
    const allButton = page.getByRole('button', { name: /^All \(2\)$/ });
    const activeButton = page.getByRole('button', { name: /^Active \(1\)$/ });
    const completedButton = page.getByRole('button', { name: /^Completed \(1\)$/ });

    await expect(allButton).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('listitem')).toHaveCount(2);

    await activeButton.click();
    await expect(activeButton).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByRole('checkbox', { name: 'Build a simple task tracker' })).toBeVisible();

    await completedButton.click();
    await expect(completedButton).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByRole('checkbox', { name: 'Review React composition patterns' })).toBeVisible();

    await allButton.click();
    await expect(page.getByRole('listitem')).toHaveCount(2);
  });

  test('sorts tasks by Priority High to Low and Low to High', async ({ page }) => {
    await page.getByLabel('New task').fill('Urgent task');
    await page.getByLabel('Priority').selectOption('High');
    await page.getByRole('button', { name: 'Add Task' }).click();

    await page.getByLabel('New task').fill('Backlog task');
    await page.getByLabel('Priority').selectOption('Low');
    await page.getByRole('button', { name: 'Add Task' }).click();

    const sortSelect = page.getByLabel('Sort by');
    await sortSelect.selectOption('priority-desc');

    const descTitles = await page.locator('.task-title').allTextContents();
    expect(descTitles[0]).toBe('Urgent task');
    expect(descTitles[descTitles.length - 1]).toBe('Backlog task');

    await sortSelect.selectOption('priority-asc');
    const ascTitles = await page.locator('.task-title').allTextContents();
    expect(ascTitles[0]).toBe('Backlog task');
    expect(ascTitles[ascTitles.length - 1]).toBe('Urgent task');
  });

  test('sorts tasks by Newest first and Oldest first', async ({ page }) => {
    await page.getByLabel('New task').fill('Newest added task');
    await page.getByRole('button', { name: 'Add Task' }).click();

    const sortSelect = page.getByLabel('Sort by');
    await expect(sortSelect).toHaveValue('newest');
    const newestTitles = await page.locator('.task-title').allTextContents();
    expect(newestTitles[0]).toBe('Newest added task');

    await sortSelect.selectOption('oldest');
    const oldestTitles = await page.locator('.task-title').allTextContents();
    expect(oldestTitles[0]).toBe('Review React composition patterns');
    expect(oldestTitles[oldestTitles.length - 1]).toBe('Newest added task');
  });

  test('combines filtering and sorting', async ({ page }) => {
    await page.getByLabel('New task').fill('Active low');
    await page.getByLabel('Priority').selectOption('Low');
    await page.getByRole('button', { name: 'Add Task' }).click();

    await page.getByLabel('New task').fill('Active high');
    await page.getByLabel('Priority').selectOption('High');
    await page.getByRole('button', { name: 'Add Task' }).click();

    await page.getByRole('button', { name: /^Active \(3\)$/ }).click();
    await page.getByLabel('Sort by').selectOption('priority-desc');

    const visibleTitles = await page.locator('.task-title').allTextContents();
    expect(visibleTitles).toEqual(['Active high', 'Build a simple task tracker', 'Active low']);
  });

  test('switches filters without losing tasks', async ({ page }) => {
    await page.getByLabel('New task').fill('Keep me');
    await page.getByRole('button', { name: 'Add Task' }).click();

    await page.getByRole('button', { name: /^Completed \(1\)$/ }).click();
    await expect(page.getByRole('listitem')).toHaveCount(1);

    await page.getByRole('button', { name: /^All \(3\)$/ }).click();
    await expect(page.getByRole('listitem')).toHaveCount(3);
    await expect(page.getByRole('checkbox', { name: 'Keep me' })).toBeVisible();
  });

  test('persists tasks after refreshing with a filter selected', async ({ page }) => {
    await page.getByLabel('New task').fill('Filter reload task');
    await page.getByRole('button', { name: 'Add Task' }).click();

    await page.getByRole('button', { name: /^Completed \(1\)$/ }).click();
    await page.reload();

    await expect(page.getByRole('button', { name: /^All \(3\)$/ })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Filter reload task' })).toBeVisible();
  });

  test('edits a task title and priority using Save button and persists after reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Edit Build a simple task tracker' }).click();

    await page.getByLabel('Edit task title').fill('Updated task title');
    await page.getByLabel('Edit task priority').selectOption('High');
    await page.getByRole('button', { name: 'Save' }).click();

    const updatedItem = page.getByRole('listitem').filter({ hasText: 'Updated task title' });
    await expect(updatedItem).toBeVisible();
    await expect(updatedItem.getByText('High', { exact: true })).toBeVisible();

    await page.reload();
    const reloadedItem = page.getByRole('listitem').filter({ hasText: 'Updated task title' });
    await expect(reloadedItem).toBeVisible();
    await expect(reloadedItem.getByText('High', { exact: true })).toBeVisible();
  });

  test('saves task edit using Enter and cancels using Escape', async ({ page }) => {
    await page.getByRole('button', { name: 'Edit Build a simple task tracker' }).click();
    const editInput = page.getByLabel('Edit task title');
    await editInput.fill('Saved with Enter');
    await editInput.press('Enter');

    await expect(page.getByRole('checkbox', { name: 'Saved with Enter' })).toBeVisible();

    await page.getByRole('button', { name: 'Edit Saved with Enter' }).click();
    const cancelInput = page.getByLabel('Edit task title');
    await cancelInput.fill('Should not save');
    await cancelInput.press('Escape');

    await expect(page.getByRole('checkbox', { name: 'Saved with Enter' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Should not save' })).not.toBeVisible();
  });

  test('prevents saving empty or whitespace-only title during edit', async ({ page }) => {
    await page.getByRole('button', { name: 'Edit Build a simple task tracker' }).click();
    const editInput = page.getByLabel('Edit task title');
    const saveButton = page.getByRole('button', { name: 'Save' });

    await editInput.fill('   ');
    await expect(saveButton).toBeDisabled();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('checkbox', { name: 'Build a simple task tracker' })).toBeVisible();
  });

  test('editing works with active filter and priority sorting', async ({ page }) => {
    await page.getByRole('button', { name: /^Active \(1\)$/ }).click();
    await page.getByLabel('Sort by').selectOption('priority-desc');

    await page.getByRole('button', { name: 'Edit Build a simple task tracker' }).click();
    await page.getByLabel('Edit task title').fill('Edited active task');
    await page.getByLabel('Edit task priority').selectOption('High');
    await page.getByRole('button', { name: 'Save' }).click();

    const editedItem = page.getByRole('listitem').filter({ hasText: 'Edited active task' });
    await expect(editedItem).toBeVisible();
    await expect(editedItem.getByText('High', { exact: true })).toBeVisible();
  });

  test('displays dashboard statistics and updates completion percentage', async ({ page }) => {
    const stats = page.getByLabel('Task statistics');
    await expect(stats).toContainText('Total2');
    await expect(stats).toContainText('Active1');
    await expect(stats).toContainText('Completed1');
    await expect(stats).toContainText('Progress50%');

    await page.getByRole('checkbox', { name: 'Build a simple task tracker' }).check();
    await expect(stats).toContainText('Completed2');
    await expect(stats).toContainText('Progress100%');
  });

  test('requires confirmation before deleting a task and allows canceling', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete Build a simple task tracker' }).click();
    await page.getByRole('button', { name: 'Cancel delete Build a simple task tracker' }).click();
    await expect(page.getByRole('checkbox', { name: 'Build a simple task tracker' })).toBeVisible();

    await page.getByRole('button', { name: 'Delete Build a simple task tracker' }).click();
    await page.getByRole('button', { name: 'Confirm delete Build a simple task tracker' }).click();
    await expect(page.getByRole('checkbox', { name: 'Build a simple task tracker' })).not.toBeVisible();
  });

  test('shows feedback messages when tasks are added, edited, and deleted', async ({ page }) => {
    await page.getByLabel('New task').fill('Feedback task');
    await page.getByRole('button', { name: 'Add Task' }).click();
    await expect(page.getByRole('status')).toHaveText('Task added: Feedback task');

    await page.getByRole('button', { name: 'Edit Feedback task' }).click();
    await page.getByLabel('Edit task title').fill('Feedback task updated');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toHaveText('Task updated: Feedback task updated');

    await page.getByRole('button', { name: 'Delete Feedback task updated' }).click();
    await page.getByRole('button', { name: 'Confirm delete Feedback task updated' }).click();
    await expect(page.getByRole('status')).toHaveText('Task deleted: Feedback task updated');
  });

  test('shows appropriate empty-state messages for Active and Completed filters', async ({ page }) => {
    await page.getByRole('checkbox', { name: 'Build a simple task tracker' }).check();
    await page.getByRole('button', { name: /^Active \(0\)$/ }).click();
    await expect(page.getByText('No active tasks. Everything is completed!')).toBeVisible();

    await page.getByRole('button', { name: /^All \(2\)$/ }).click();
    await page.getByRole('checkbox', { name: 'Review React composition patterns' }).uncheck();
    await page.getByRole('checkbox', { name: 'Build a simple task tracker' }).uncheck();
    await page.getByRole('button', { name: /^Completed \(0\)$/ }).click();
    await expect(page.getByText('No completed tasks yet.')).toBeVisible();
  });

  test('keeps task titles readable without vertical squeezing at 393px mobile width', async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 852 });

    const titleLocator = page.locator('.task-title', { hasText: 'Build a simple task tracker' });
    await expect(titleLocator).toBeVisible();

    const box = await titleLocator.boundingBox();
    expect(box).not.toBeNull();
    expect(box.width).toBeGreaterThan(150);
    expect(box.height).toBeLessThan(40);

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
