<script lang="ts">
import { intent } from '../src/intent.ts';
</script>

<button type="button" {@attach intent('press')}>Save</button>
