import type { DefineComponent } from 'vue'

export type FlankDirection = 'row' | 'row-reverse' | 'column' | 'column-reverse'

/** Style binding accepted on a flank region. Mirrors a Vue `style` value. */
export type FlankStyle =
  | string
  | Record<string, string | number | undefined>
  | Array<string | Record<string, string | number | undefined>>

/** Class binding accepted on a flank region. */
export type FlankClass = string | Record<string, boolean> | Array<string | Record<string, boolean>>

/** One of the three regions. Same shape as vue-mobius `Flex` child config. */
export interface FlankChild {
  visible?: boolean
  style?: FlankStyle
  class?: FlankClass
}

export interface FlankLayoutProps {
  direction?: FlankDirection
  start?: FlankChild
  main?: FlankChild
  end?: FlankChild
}

export interface FlankLayoutApp {
  component(name: string, component: unknown): unknown
}

export type FlankLayoutComponent = DefineComponent<FlankLayoutProps> & {
  install(app: FlankLayoutApp): void
}
