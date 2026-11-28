import type { Component } from 'vue'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { sectionPath, sections } from './sections'

const pages = import.meta.glob<{ default: Component }>('./pages/*.vue')

const routes: RouteRecordRaw[] = sections.map((name) => {
  const path = sectionPath(name)
  const page = pages[`./pages/${path}.vue`]
  if (!page) throw new Error(`playground: no pages/${path}.vue for section "${name}"`)
  return { name: path, path: `/${path}`, component: page, meta: { title: name } }
})

routes.push({ path: '/:pathMatch(.*)*', redirect: `/${sectionPath(sections[0]!)}` })

export const router = createRouter({ history: createWebHistory(), routes })

router.afterEach((to) => {
  document.title = `${String(to.meta.title ?? '')} · ui-neobrutal`
})
