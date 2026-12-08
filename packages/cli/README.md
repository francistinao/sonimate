<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="72" height="72" alt="Sonimate" />
  </picture>
</p>

# @sonimate/cli

An MCP server and agent skill that teach AI coding agents the Sonimate API.

Part of [Sonimate](https://sonimate.francistinao.com): macOS-style motion with short interface sounds that are generated in code and move with the element.

## MCP server

Claude Code:

```bash
claude mcp add sonimate -- npx -y @sonimate/cli mcp
```

Other MCP clients:

```json
{
  "mcpServers": {
    "sonimate": { "command": "npx", "args": ["-y", "@sonimate/cli", "mcp"] }
  }
}
```

## Agent skill

```bash
npx @sonimate/cli skill
npx @sonimate/cli skill --global
```

The first installs to `./.claude/skills`, the second to `~/.claude/skills`. `--dir <path>` picks another folder and `--overwrite` replaces an installed skill.

## Documentation

[MCP server guide](https://sonimate.francistinao.com/docs/mcp) · [All docs](https://sonimate.francistinao.com) · [GitHub](https://github.com/francistinao/sonimate)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
