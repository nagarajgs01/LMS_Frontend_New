interface Cookie {
  value: string
  expires?: Date | null
  maxAge?: number | null
  path?: string
  domain?: string
  secure?: boolean
  httpOnly?: boolean
}

export function mockCookie(initialTime = new Date()) {
  const store = new Map<string, Cookie>()
  let currentTime = initialTime
  
  function parseCookieString(cookieString: string): {
    name: string
    value: string
    expires?: Date | null
    maxAge?: number | null
    path?: string
    domain?: string
    secure?: boolean
    httpOnly?: boolean
  } {
    const parts = cookieString.split(';').map(part => part.trim())
    const [nameValue, ...attributes] = parts
    const [name, value] = nameValue.split('=')
    
    const cookie: any = { name, value }
    
    attributes.forEach(attr => {
      const [attrName, attrValue] = attr.split('=').map(s => s.trim())
      const lowerAttrName = attrName.toLowerCase()
      
      switch (lowerAttrName) {
        case 'expires':
          if (attrValue && attrValue.toLowerCase() !== 'expired') {
            cookie.expires = new Date(attrValue)
          } else {
            cookie.expires = new Date(0)
          }
          break
        case 'max-age':
          cookie.maxAge = parseInt(attrValue, 10)
          if (cookie.maxAge <= 0) {
            cookie.expires = new Date(0)
          }
          break
        case 'path':
          cookie.path = attrValue
          break
        case 'domain':
          cookie.domain = attrValue
          break
        case 'secure':
          cookie.secure = true
          break
        case 'httponly':
          cookie.httpOnly = true
          break
      }
    })
    
    return cookie
  }
  
  function isCookieExpired(cookie: Cookie): boolean {
    const now = currentTime
    
    if (cookie.maxAge !== undefined && cookie.maxAge !== null) {
      return cookie.maxAge <= 0
    }
    
    if (cookie.expires) {
      return cookie.expires <= now
    }
    
    return false
  }
  
  function getCookieString(): string {
    const validCookies: string[] = []
    
    store.forEach((cookie, name) => {
      if (!isCookieExpired(cookie)) {
        validCookies.push(`${name}=${cookie.value}`)
      }
    })
    
    return validCookies.join('; ')
  }
  
  function setCookie(cookieString: string): void {
    const parsed = parseCookieString(cookieString)
    const { name, value, expires, maxAge, path, domain, secure, httpOnly } = parsed
    
    const isDelete =
      (expires && expires <= currentTime) ||
      (maxAge !== undefined && maxAge <= 0) ||
      value === ''
    
    if (isDelete) {
      store.delete(name)
    } else {
      store.set(name, {
        value,
        expires,
        maxAge,
        path,
        domain,
        secure,
        httpOnly
      })
    }
  }
  
  const originalDescriptor = Object.getOwnPropertyDescriptor(document, 'cookie')
  
  Object.defineProperty(document, 'cookie', {
    configurable: true,
    enumerable: true,
    get: () => getCookieString(),
    set: (value: string) => setCookie(value)
  })
  
  return {
    clear: () => store.clear(),
    getStore: () => new Map(store),
    getAllCookies: () => Array.from(store.entries()).map(([name, cookie]) => ({ name, ...cookie })),
    deleteCookie: (name: string) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
    },
    
    setCurrentTime: (time: Date) => {
      currentTime = time
    },
    getCurrentTime: () => currentTime,
    
    restore: () => {
      if (originalDescriptor) {
        Object.defineProperty(document, 'cookie', originalDescriptor)
      } else {
        delete (document as any).cookie
      }
    }
  }
}